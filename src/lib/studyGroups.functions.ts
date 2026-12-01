import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

function isIsGroupMemberPermError(err: { message?: string; code?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? "").toLowerCase();
  return (
    msg.includes("is_group_member") || (err.code === "42501" && msg.includes("permission denied"))
  );
}

async function getAdminFallbackIfAvailable(): Promise<SupabaseClient<Database> | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.SUPABASE_URL) {
    return null;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

function throwPermError(): never {
  throw new Error(
    "Database permission denied for function is_group_member. Run the migration supabase/migrations/20261201111500_fix_study_group_rls.sql in your Supabase SQL Editor.",
  );
}

async function resolveDisplayNames(
  supabase: SupabaseClient<Database>,
  userIds: string[],
): Promise<Map<string, { full_name: string; username: string | null }>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  const map = new Map<string, { full_name: string; username: string | null }>();
  if (!uniqueIds.length) return map;

  const { data: names } = await supabase.rpc("get_display_names", { _ids: uniqueIds });
  for (const n of (names ?? []) as {
    user_id: string;
    display_name: string | null;
    username: string | null;
  }[]) {
    map.set(n.user_id, {
      full_name: n.display_name || "Member",
      username: n.username ?? null,
    });
  }
  return map;
}

async function assertGroupMember(
  supabase: SupabaseClient<Database>,
  groupId: string,
  userId: string,
): Promise<{ client: SupabaseClient<Database>; role: string }> {
  const { data: mem, error } = await supabase
    .from("study_group_members")
    .select("role")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isIsGroupMemberPermError(error)) {
      const admin = await getAdminFallbackIfAvailable();
      if (!admin) throwPermError();
      const { data: adminMem, error: adminErr } = await admin
        .from("study_group_members")
        .select("role")
        .eq("group_id", groupId)
        .eq("user_id", userId)
        .maybeSingle();
      if (adminErr) throw new Error(adminErr.message);
      if (!adminMem) throw new Error("You are not a member of this study group.");
      return { client: admin, role: adminMem.role };
    }
    throw new Error(error.message);
  }

  if (!mem) throw new Error("You are not a member of this study group.");
  return { client: supabase, role: mem.role };
}

export const listMyGroups = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    let client: SupabaseClient<Database> = context.supabase;
    let membershipsRes = await client
      .from("study_group_members")
      .select("group_id, role, joined_at")
      .eq("user_id", context.userId);

    if (membershipsRes.error) {
      if (isIsGroupMemberPermError(membershipsRes.error)) {
        const admin = await getAdminFallbackIfAvailable();
        if (!admin) throwPermError();
        client = admin;
        membershipsRes = await client
          .from("study_group_members")
          .select("group_id, role, joined_at")
          .eq("user_id", context.userId);
      }
      if (membershipsRes.error) throw new Error(membershipsRes.error.message);
    }

    const memberships = membershipsRes.data ?? [];
    const ids = memberships.map((m) => m.group_id);
    if (ids.length === 0) return [];

    const [{ data: groups, error: groupsErr }, { data: allMemberRows }] = await Promise.all([
      client
        .from("study_groups")
        .select("*")
        .in("id", ids)
        .order("created_at", { ascending: false }),
      client.from("study_group_members").select("group_id").in("group_id", ids),
    ]);

    if (groupsErr) throw new Error(groupsErr.message);

    const countMap = new Map<string, number>();
    for (const row of allMemberRows ?? []) {
      countMap.set(row.group_id, (countMap.get(row.group_id) ?? 0) + 1);
    }

    return (groups ?? []).map((g) => ({
      ...g,
      role: memberships.find((m) => m.group_id === g.id)?.role ?? "member",
      memberCount: countMap.get(g.id) ?? 1,
    }));
  });

export const createGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        name: z.string().trim().min(2).max(80),
        description: z.string().trim().max(500).optional(),
        goal: z.string().trim().max(200).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    let client: SupabaseClient<Database> = context.supabase;
    let res = await client
      .from("study_groups")
      .insert({
        owner_id: context.userId,
        name: data.name,
        description: data.description || null,
        goal: data.goal || null,
      })
      .select()
      .single();

    if (res.error) {
      if (isIsGroupMemberPermError(res.error)) {
        const admin = await getAdminFallbackIfAvailable();
        if (!admin) throwPermError();
        client = admin;
        res = await client
          .from("study_groups")
          .insert({
            owner_id: context.userId,
            name: data.name,
            description: data.description || null,
            goal: data.goal || null,
          })
          .select()
          .single();

        if (!res.error && res.data) {
          await client
            .from("study_group_members")
            .upsert(
              { group_id: res.data.id, user_id: context.userId, role: "owner" },
              { onConflict: "group_id,user_id" },
            );
        }
      }
      if (res.error) throw new Error(res.error.message);
    }

    return res.data;
  });

export const updateGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        name: z.string().trim().min(2).max(80),
        description: z.string().trim().max(500).optional(),
        goal: z.string().trim().max(200).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);
    if (role !== "owner") throw new Error("Only the group owner can update group settings.");

    const { data: updated, error } = await client
      .from("study_groups")
      .update({
        name: data.name,
        description: data.description || null,
        goal: data.goal || null,
      })
      .eq("id", data.id)
      .eq("owner_id", context.userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return updated;
  });

export const deleteGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);
    if (role !== "owner") throw new Error("Only the group owner can delete this group.");

    const { error } = await client
      .from("study_groups")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", context.userId);

    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const joinGroupByCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ invite_code: z.string().trim().min(4).max(20) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const normalizedCode = data.invite_code.trim().toLowerCase();
    const { data: gid, error } = await context.supabase.rpc("join_group_by_invite", {
      _code: normalizedCode,
    });
    if (error) throw new Error(error.message || "Invalid invite code");

    const groupId = gid as string;
    let groupName = "";

    const groupRes = await context.supabase
      .from("study_groups")
      .select("id, name")
      .eq("id", groupId)
      .maybeSingle();

    if (groupRes.error && isIsGroupMemberPermError(groupRes.error)) {
      const admin = await getAdminFallbackIfAvailable();
      if (admin) {
        const { data: gAdmin } = await admin
          .from("study_groups")
          .select("id, name")
          .eq("id", groupId)
          .maybeSingle();
        groupName = gAdmin?.name ?? "";
      }
    } else {
      groupName = groupRes.data?.name ?? "";
    }

    await context.supabase.from("notifications").insert({
      user_id: context.userId,
      type: "group",
      title: "Joined Study Group",
      body: `You joined ${groupName || "a study group"}! Start prepping together.`,
      link: `/groups/${groupId}`,
    });

    return { id: groupId, name: groupName };
  });

export const leaveGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ group_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { client, role } = await assertGroupMember(
      context.supabase,
      data.group_id,
      context.userId,
    );
    if (role === "owner") {
      throw new Error("Group owners cannot leave directly. Delete the group instead.");
    }

    const { error } = await client
      .from("study_group_members")
      .delete()
      .eq("group_id", data.group_id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getGroup = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);

    const [{ data: group, error: gErr }, { data: members, error: mErr }] = await Promise.all([
      client.from("study_groups").select("*").eq("id", data.id).single(),
      client
        .from("study_group_members")
        .select("user_id, role, joined_at")
        .eq("group_id", data.id)
        .order("joined_at", { ascending: true }),
    ]);

    if (gErr) throw new Error(gErr.message);
    if (mErr) throw new Error(mErr.message);

    const memberIds = (members ?? []).map((m) => m.user_id);

    const [nameMap, problemBoardRes, streakBoardRes] = await Promise.all([
      resolveDisplayNames(context.supabase, memberIds),
      context.supabase.rpc("get_leaderboard", { _scope: "all", _metric: "problems" }),
      context.supabase.rpc("get_leaderboard", { _scope: "all", _metric: "streak" }),
    ]);

    const solvedMap = new Map<string, number>();
    for (const row of problemBoardRes.data ?? []) {
      solvedMap.set(row.user_id, Number(row.score) || 0);
    }
    const streakMap = new Map<string, number>();
    for (const row of streakBoardRes.data ?? []) {
      streakMap.set(row.user_id, Number(row.score) || 0);
    }

    return {
      group,
      myRole: role,
      isOwner: group.owner_id === context.userId,
      members: (members ?? []).map((m) => ({
        ...m,
        profile: nameMap.get(m.user_id) ?? null,
        solvedCount: solvedMap.get(m.user_id) ?? 0,
        streakCount: streakMap.get(m.user_id) ?? 0,
      })),
    };
  });

export const listGroupMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ group_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertGroupMember(context.supabase, data.group_id, context.userId);

    const { data: posts, error } = await context.supabase
      .from("community_posts")
      .select("*")
      .eq("room", `group:${data.group_id}`)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw new Error(error.message);

    const authorIds = Array.from(new Set((posts ?? []).map((p) => p.author_id)));
    const nameMap = await resolveDisplayNames(context.supabase, authorIds);

    return (posts ?? []).map((p) => {
      const profile = nameMap.get(p.author_id);
      return {
        id: p.id,
        author_id: p.author_id,
        author_name: profile?.full_name ?? "Member",
        author_username: profile?.username ?? null,
        isAuthor: p.author_id === context.userId,
        title: p.title,
        body: p.body,
        created_at: p.created_at,
      };
    });
  });

export const sendGroupMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        group_id: z.string().uuid(),
        content: z.string().trim().min(1).max(2000),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertGroupMember(context.supabase, data.group_id, context.userId);

    const { data: post, error } = await context.supabase
      .from("community_posts")
      .insert({
        author_id: context.userId,
        room: `group:${data.group_id}`,
        title: "Study Group Update",
        body: data.content,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return post;
  });

export const deleteGroupMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ group_id: z.string().uuid(), message_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertGroupMember(context.supabase, data.group_id, context.userId);

    const { error } = await context.supabase
      .from("community_posts")
      .delete()
      .eq("id", data.message_id)
      .eq("room", `group:${data.group_id}`)
      .eq("author_id", context.userId);

    if (error) throw new Error(error.message);
    return { ok: true };
  });
