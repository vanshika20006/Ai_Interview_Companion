import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateText } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { createAiProvider } from "@/lib/ai-provider.server";
import {
  ROOMS,
  POST_TYPES,
  DIFFICULTIES,
  VERDICTS,
  encodePostBody,
  decodePostBody,
  type CommunityPostMeta,
} from "@/lib/community-meta";

export { ROOMS };

const PostMetaSchema = z
  .object({
    postType: z.enum(POST_TYPES).optional(),
    company: z.string().max(60).optional(),
    role: z.string().max(80).optional(),
    difficulty: z.enum(DIFFICULTIES).optional(),
    verdict: z.enum(VERDICTS).optional(),
    tags: z.array(z.string().max(32)).max(6).optional(),
    acceptedCommentId: z.string().uuid().optional(),
  })
  .optional();

export interface CommunityAuthor {
  id: string;
  display_name: string;
  username: string | null;
}

export interface CommunityPostItem {
  id: string;
  author_id: string;
  room: string;
  title: string;
  body: string;
  content: string;
  meta: CommunityPostMeta;
  like_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  author: CommunityAuthor | null;
  liked: boolean;
  saved: boolean;
  isAuthor: boolean;
}

export interface CommunityCommentItem {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author: CommunityAuthor | null;
  isAuthor: boolean;
}

async function resolveAuthorMap(
  supabase: SupabaseClient<Database>,
  authorIds: string[],
): Promise<Map<string, CommunityAuthor>> {
  const uniqueIds = Array.from(new Set(authorIds.filter(Boolean)));
  const pmap = new Map<string, CommunityAuthor>();
  if (!uniqueIds.length) return pmap;

  const { data: names } = await supabase.rpc("get_display_names", { _ids: uniqueIds });
  for (const n of (names ?? []) as {
    user_id: string;
    display_name: string;
    username: string | null;
  }[]) {
    pmap.set(n.user_id, {
      id: n.user_id,
      display_name: n.display_name || "Anonymous",
      username: n.username ?? null,
    });
  }
  return pmap;
}

export const listPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        room: z.string().optional(),
        search: z.string().optional(),
        sort: z.enum(["latest", "top", "discussed", "unanswered"]).optional(),
        filter: z.enum(["all", "saved", "mine"]).optional(),
        tag: z.string().optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { data: allPosts, error } = await context.supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);

    const rawPosts = (allPosts ?? []).filter((p) => !p.room.startsWith("group:"));
    const ids = rawPosts.map((p) => p.id);
    const authorIds = Array.from(new Set(rawPosts.map((p) => p.author_id)));

    const [pmap, { data: myLikes }, { data: mySaves }] = await Promise.all([
      resolveAuthorMap(context.supabase, authorIds),
      ids.length
        ? context.supabase
            .from("post_likes")
            .select("post_id")
            .eq("user_id", context.userId)
            .in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
      ids.length
        ? context.supabase
            .from("saved_posts")
            .select("post_id")
            .eq("user_id", context.userId)
            .in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
    ]);

    const liked = new Set((myLikes ?? []).map((l) => l.post_id));
    const saved = new Set((mySaves ?? []).map((s) => s.post_id));

    // Decode posts and compute global stats (room counts, trending tags, top contributors)
    const roomCounts: Record<string, number> = { All: rawPosts.length };
    for (const r of ROOMS) roomCounts[r] = 0;

    const tagCounts = new Map<string, number>();
    const contributorStats = new Map<
      string,
      { author: CommunityAuthor; posts: number; likes: number }
    >();

    const enriched: CommunityPostItem[] = rawPosts.map((p) => {
      const decoded = decodePostBody(p.body);
      const author = pmap.get(p.author_id) ?? {
        id: p.author_id,
        display_name: "Member",
        username: null,
      };

      roomCounts[p.room] = (roomCounts[p.room] ?? 0) + 1;

      for (const t of decoded.meta.tags ?? []) {
        const key = t.trim();
        if (key) tagCounts.set(key, (tagCounts.get(key) ?? 0) + 1);
      }
      if (decoded.meta.company) {
        const comp = decoded.meta.company.trim();
        if (comp) tagCounts.set(comp, (tagCounts.get(comp) ?? 0) + 1);
      }

      const prev = contributorStats.get(p.author_id) ?? { author, posts: 0, likes: 0 };
      prev.posts += 1;
      prev.likes += p.like_count;
      contributorStats.set(p.author_id, prev);

      return {
        ...p,
        content: decoded.content,
        meta: decoded.meta,
        author,
        liked: liked.has(p.id),
        saved: saved.has(p.id),
        isAuthor: p.author_id === context.userId,
      };
    });

    // Apply filters
    let filtered = enriched;
    if (data.room && data.room !== "All") {
      filtered = filtered.filter((p) => p.room === data.room);
    }
    if (data.filter === "saved") {
      filtered = filtered.filter((p) => p.saved);
    } else if (data.filter === "mine") {
      filtered = filtered.filter((p) => p.isAuthor);
    }
    if (data.tag?.trim()) {
      const needle = data.tag.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          (p.meta.tags ?? []).some((t) => t.toLowerCase() === needle) ||
          p.meta.company?.toLowerCase() === needle,
      );
    }
    if (data.search?.trim()) {
      const q = data.search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.meta.company?.toLowerCase().includes(q) ||
          p.meta.role?.toLowerCase().includes(q) ||
          (p.meta.tags ?? []).some((t) => t.toLowerCase().includes(q)),
      );
    }

    // Apply sort
    const sortMode = data.sort ?? "latest";
    if (sortMode === "unanswered") {
      filtered = filtered.filter((p) => p.comment_count === 0);
    } else if (sortMode === "top") {
      filtered = [...filtered].sort(
        (a, b) =>
          b.like_count - a.like_count ||
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    } else if (sortMode === "discussed") {
      filtered = [...filtered].sort(
        (a, b) =>
          b.comment_count - a.comment_count ||
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }

    const trendingTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag, count]) => ({ tag, count }));

    const topContributors = Array.from(contributorStats.values())
      .sort((a, b) => b.posts * 3 + b.likes - (a.posts * 3 + a.likes))
      .slice(0, 5);

    return {
      posts: filtered,
      roomCounts,
      trendingTags,
      topContributors,
      totalPosts: rawPosts.length,
      totalInteractions: rawPosts.reduce((acc, p) => acc + p.like_count + p.comment_count, 0),
    };
  });

export const getPost = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: post, error } = await context.supabase
      .from("community_posts")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    if (post.room.startsWith("group:")) {
      throw new Error("Post not found");
    }

    const { data: comments } = await context.supabase
      .from("comments")
      .select("*")
      .eq("post_id", data.id)
      .order("created_at", { ascending: true });

    const authorIds = Array.from(
      new Set([post.author_id, ...(comments ?? []).map((c) => c.author_id)]),
    );

    const [pmap, { data: like }, { data: save }] = await Promise.all([
      resolveAuthorMap(context.supabase, authorIds),
      context.supabase
        .from("post_likes")
        .select("post_id")
        .eq("user_id", context.userId)
        .eq("post_id", data.id)
        .maybeSingle(),
      context.supabase
        .from("saved_posts")
        .select("post_id")
        .eq("user_id", context.userId)
        .eq("post_id", data.id)
        .maybeSingle(),
    ]);

    const decoded = decodePostBody(post.body);

    return {
      post: {
        ...post,
        content: decoded.content,
        meta: decoded.meta,
        author: pmap.get(post.author_id) ?? {
          id: post.author_id,
          display_name: "Member",
          username: null,
        },
        liked: !!like,
        saved: !!save,
        isAuthor: post.author_id === context.userId,
      } satisfies CommunityPostItem,
      comments: (comments ?? []).map((c): CommunityCommentItem => ({
        ...c,
        author: pmap.get(c.author_id) ?? {
          id: c.author_id,
          display_name: "Member",
          username: null,
        },
        isAuthor: c.author_id === context.userId,
      })),
      liked: !!like,
      saved: !!save,
    };
  });

export const createPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        room: z.enum(ROOMS),
        title: z.string().trim().min(3).max(200),
        body: z.string().trim().min(5).max(8000),
        meta: PostMetaSchema,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const encodedBody = encodePostBody(data.body, data.meta);
    const { data: row, error } = await context.supabase
      .from("community_posts")
      .insert({
        author_id: context.userId,
        room: data.room,
        title: data.title,
        body: encodedBody,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updatePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        room: z.enum(ROOMS),
        title: z.string().trim().min(3).max(200),
        body: z.string().trim().min(5).max(8000),
        meta: PostMetaSchema,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const encodedBody = encodePostBody(data.body, data.meta);
    const { data: row, error } = await context.supabase
      .from("community_posts")
      .update({
        room: data.room,
        title: data.title,
        body: encodedBody,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id)
      .eq("author_id", context.userId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("community_posts")
      .delete()
      .eq("id", data.id)
      .eq("author_id", context.userId);
    if (error) throw new Error(error.message);

    await context.supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", context.userId)
      .eq("item_type", "post")
      .eq("item_id", data.id);

    return { ok: true };
  });

export const toggleAcceptedComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ post_id: z.string().uuid(), comment_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: post, error: fetchErr } = await context.supabase
      .from("community_posts")
      .select("id, author_id, body")
      .eq("id", data.post_id)
      .single();
    if (fetchErr || !post) throw new Error("Post not found");
    if (post.author_id !== context.userId) {
      throw new Error("Only the post author can accept an answer.");
    }

    const decoded = decodePostBody(post.body);
    const nextAccepted =
      decoded.meta.acceptedCommentId === data.comment_id ? undefined : data.comment_id;
    const nextMeta: CommunityPostMeta = { ...decoded.meta, acceptedCommentId: nextAccepted };
    const encodedBody = encodePostBody(decoded.content, nextMeta);

    const { error } = await context.supabase
      .from("community_posts")
      .update({ body: encodedBody, updated_at: new Date().toISOString() })
      .eq("id", data.post_id)
      .eq("author_id", context.userId);
    if (error) throw new Error(error.message);

    return { acceptedCommentId: nextAccepted ?? null };
  });

export const addComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ post_id: z.string().uuid(), body: z.string().trim().min(1).max(4000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("comments")
      .insert({ post_id: data.post_id, author_id: context.userId, body: data.body })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ id: z.string().uuid(), body: z.string().trim().min(1).max(4000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("comments")
      .update({ body: data.body })
      .eq("id", data.id)
      .eq("author_id", context.userId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("comments")
      .delete()
      .eq("id", data.id)
      .eq("author_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const toggleLike = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ post_id: z.string().uuid(), liked: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.liked) {
      await context.supabase
        .from("post_likes")
        .delete()
        .eq("post_id", data.post_id)
        .eq("user_id", context.userId);
    } else {
      await context.supabase
        .from("post_likes")
        .insert({ post_id: data.post_id, user_id: context.userId });
    }
    return { ok: true };
  });

export const toggleSavePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) =>
    z.object({ post_id: z.string().uuid(), saved: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.saved) {
      await context.supabase
        .from("saved_posts")
        .delete()
        .eq("post_id", data.post_id)
        .eq("user_id", context.userId);

      await context.supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", context.userId)
        .eq("item_type", "post")
        .eq("item_id", data.post_id);
    } else {
      await context.supabase
        .from("saved_posts")
        .insert({ post_id: data.post_id, user_id: context.userId });

      const { data: post } = await context.supabase
        .from("community_posts")
        .select("title, room")
        .eq("id", data.post_id)
        .maybeSingle();

      if (post) {
        await context.supabase.from("bookmarks").upsert(
          {
            user_id: context.userId,
            item_type: "post",
            item_id: data.post_id,
            title: post.title,
            subtitle: post.room ? `Room: ${post.room}` : "Community",
            url: `/community/${data.post_id}`,
          },
          { onConflict: "user_id,item_type,item_id" },
        );
      }
    }
    return { ok: true };
  });

export const generateAiPostInsight = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ post_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: post, error } = await context.supabase
      .from("community_posts")
      .select("id, room, title, body")
      .eq("id", data.post_id)
      .single();
    if (error || !post) throw new Error("Post not found");

    const decoded = decodePostBody(post.body);
    const key = process.env.GEMINI_API_KEY || process.env.LOVABLE_API_KEY;
    if (!key) {
      throw new Error("AI Mentor is unavailable because the API key is not configured.");
    }

    const provider = createAiProvider(key);
    const model = provider("google/gemini-2.5-flash");

    const { text } = await generateText({
      model,
      system:
        "You are Placement AI's Senior Technical Mentor inside the student Community Forum. Give a concise, high-signal, actionable response in clean Markdown (with sections like **Key Takeaways**, **Approach / Hint**, or **Action Items**). Tailor your advice to the post room (DSA, Resume Review, Mock Interview, Placement Experience, or General). Keep it under 300 words.",
      prompt: `Room: ${post.room}\nTitle: ${post.title}\nTags: ${(decoded.meta.tags ?? []).join(", ") || "None"}\nCompany: ${decoded.meta.company ?? "N/A"}\n\nPost Content:\n${decoded.content.slice(0, 6000)}`,
    });

    return { insight: text.trim() };
  });
