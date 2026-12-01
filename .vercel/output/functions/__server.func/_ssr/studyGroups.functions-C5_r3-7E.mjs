import { l as createServerFn } from "./esm-DfWlTJug.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-8cCqfduu.mjs";
import { ht as stringType, pt as objectType } from "../_libs/@ai-sdk/gateway+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-WyeGlzP8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studyGroups.functions-C5_r3-7E.js
function isIsGroupMemberPermError(err) {
	if (!err) return false;
	const msg = (err.message ?? "").toLowerCase();
	return msg.includes("is_group_member") || err.code === "42501" && msg.includes("permission denied");
}
async function getAdminFallbackIfAvailable() {
	if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.SUPABASE_URL) return null;
	const { supabaseAdmin } = await import("./client.server-Cl8mK3qm.mjs");
	return supabaseAdmin;
}
function throwPermError() {
	throw new Error("Database permission denied for function is_group_member. Run the migration supabase/migrations/20261201111500_fix_study_group_rls.sql in your Supabase SQL Editor.");
}
async function resolveDisplayNames(supabase, userIds) {
	const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
	const map = /* @__PURE__ */ new Map();
	if (!uniqueIds.length) return map;
	const { data: names } = await supabase.rpc("get_display_names", { _ids: uniqueIds });
	for (const n of names ?? []) map.set(n.user_id, {
		full_name: n.display_name || "Member",
		username: n.username ?? null
	});
	return map;
}
async function assertGroupMember(supabase, groupId, userId) {
	const { data: mem, error } = await supabase.from("study_group_members").select("role").eq("group_id", groupId).eq("user_id", userId).maybeSingle();
	if (error) {
		if (isIsGroupMemberPermError(error)) {
			const admin = await getAdminFallbackIfAvailable();
			if (!admin) throwPermError();
			const { data: adminMem, error: adminErr } = await admin.from("study_group_members").select("role").eq("group_id", groupId).eq("user_id", userId).maybeSingle();
			if (adminErr) throw new Error(adminErr.message);
			if (!adminMem) throw new Error("You are not a member of this study group.");
			return {
				client: admin,
				role: adminMem.role
			};
		}
		throw new Error(error.message);
	}
	if (!mem) throw new Error("You are not a member of this study group.");
	return {
		client: supabase,
		role: mem.role
	};
}
var listMyGroups_createServerFn_handler = createServerRpc({
	id: "f439bcfe0cd6dd7c895d483ceac74f6a506a0225e13fc067d984837434a10db7",
	name: "listMyGroups",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => listMyGroups.__executeServer(opts));
var listMyGroups = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listMyGroups_createServerFn_handler, async ({ context }) => {
	let client = context.supabase;
	let membershipsRes = await client.from("study_group_members").select("group_id, role, joined_at").eq("user_id", context.userId);
	if (membershipsRes.error) {
		if (isIsGroupMemberPermError(membershipsRes.error)) {
			const admin = await getAdminFallbackIfAvailable();
			if (!admin) throwPermError();
			client = admin;
			membershipsRes = await client.from("study_group_members").select("group_id, role, joined_at").eq("user_id", context.userId);
		}
		if (membershipsRes.error) throw new Error(membershipsRes.error.message);
	}
	const memberships = membershipsRes.data ?? [];
	const ids = memberships.map((m) => m.group_id);
	if (ids.length === 0) return [];
	const [{ data: groups, error: groupsErr }, { data: allMemberRows }] = await Promise.all([client.from("study_groups").select("*").in("id", ids).order("created_at", { ascending: false }), client.from("study_group_members").select("group_id").in("group_id", ids)]);
	if (groupsErr) throw new Error(groupsErr.message);
	const countMap = /* @__PURE__ */ new Map();
	for (const row of allMemberRows ?? []) countMap.set(row.group_id, (countMap.get(row.group_id) ?? 0) + 1);
	return (groups ?? []).map((g) => ({
		...g,
		role: memberships.find((m) => m.group_id === g.id)?.role ?? "member",
		memberCount: countMap.get(g.id) ?? 1
	}));
});
var createGroup_createServerFn_handler = createServerRpc({
	id: "3cd3fdda7e34b7bfd3005e7d9540a7496e70c997503b4d711da772825350fea6",
	name: "createGroup",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => createGroup.__executeServer(opts));
var createGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	name: stringType().trim().min(2).max(80),
	description: stringType().trim().max(500).optional(),
	goal: stringType().trim().max(200).optional()
}).parse(input)).handler(createGroup_createServerFn_handler, async ({ data, context }) => {
	let client = context.supabase;
	let res = await client.from("study_groups").insert({
		owner_id: context.userId,
		name: data.name,
		description: data.description || null,
		goal: data.goal || null
	}).select().single();
	if (res.error) {
		if (isIsGroupMemberPermError(res.error)) {
			const admin = await getAdminFallbackIfAvailable();
			if (!admin) throwPermError();
			client = admin;
			res = await client.from("study_groups").insert({
				owner_id: context.userId,
				name: data.name,
				description: data.description || null,
				goal: data.goal || null
			}).select().single();
			if (!res.error && res.data) await client.from("study_group_members").upsert({
				group_id: res.data.id,
				user_id: context.userId,
				role: "owner"
			}, { onConflict: "group_id,user_id" });
		}
		if (res.error) throw new Error(res.error.message);
	}
	return res.data;
});
var updateGroup_createServerFn_handler = createServerRpc({
	id: "a17358cceaa84592f72270060d40b05d7446c4ca696b10b091de0fe514844c71",
	name: "updateGroup",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => updateGroup.__executeServer(opts));
var updateGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	name: stringType().trim().min(2).max(80),
	description: stringType().trim().max(500).optional(),
	goal: stringType().trim().max(200).optional()
}).parse(input)).handler(updateGroup_createServerFn_handler, async ({ data, context }) => {
	const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);
	if (role !== "owner") throw new Error("Only the group owner can update group settings.");
	const { data: updated, error } = await client.from("study_groups").update({
		name: data.name,
		description: data.description || null,
		goal: data.goal || null
	}).eq("id", data.id).eq("owner_id", context.userId).select().single();
	if (error) throw new Error(error.message);
	return updated;
});
var deleteGroup_createServerFn_handler = createServerRpc({
	id: "c0d3b2100cdd218a9a56ad9988d26cea405e17fd7e0b5a533768bce2e22e353f",
	name: "deleteGroup",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => deleteGroup.__executeServer(opts));
var deleteGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(deleteGroup_createServerFn_handler, async ({ data, context }) => {
	const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);
	if (role !== "owner") throw new Error("Only the group owner can delete this group.");
	const { error } = await client.from("study_groups").delete().eq("id", data.id).eq("owner_id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var joinGroupByCode_createServerFn_handler = createServerRpc({
	id: "8ea39c6f890292200a098365931af0de11bde85436de57846310f76c39e8e265",
	name: "joinGroupByCode",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => joinGroupByCode.__executeServer(opts));
var joinGroupByCode = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ invite_code: stringType().trim().min(4).max(20) }).parse(input)).handler(joinGroupByCode_createServerFn_handler, async ({ data, context }) => {
	const normalizedCode = data.invite_code.trim().toLowerCase();
	const { data: gid, error } = await context.supabase.rpc("join_group_by_invite", { _code: normalizedCode });
	if (error) throw new Error(error.message || "Invalid invite code");
	const groupId = gid;
	let groupName = "";
	const groupRes = await context.supabase.from("study_groups").select("id, name").eq("id", groupId).maybeSingle();
	if (groupRes.error && isIsGroupMemberPermError(groupRes.error)) {
		const admin = await getAdminFallbackIfAvailable();
		if (admin) {
			const { data: gAdmin } = await admin.from("study_groups").select("id, name").eq("id", groupId).maybeSingle();
			groupName = gAdmin?.name ?? "";
		}
	} else groupName = groupRes.data?.name ?? "";
	await context.supabase.from("notifications").insert({
		user_id: context.userId,
		type: "group",
		title: "Joined Study Group",
		body: `You joined ${groupName || "a study group"}! Start prepping together.`,
		link: `/groups/${groupId}`
	});
	return {
		id: groupId,
		name: groupName
	};
});
var leaveGroup_createServerFn_handler = createServerRpc({
	id: "e778c034b6ece8f30464218c338e523c0190e8ef13a8df455291db4c2b3457f2",
	name: "leaveGroup",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => leaveGroup.__executeServer(opts));
var leaveGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ group_id: stringType().uuid() }).parse(input)).handler(leaveGroup_createServerFn_handler, async ({ data, context }) => {
	const { client, role } = await assertGroupMember(context.supabase, data.group_id, context.userId);
	if (role === "owner") throw new Error("Group owners cannot leave directly. Delete the group instead.");
	const { error } = await client.from("study_group_members").delete().eq("group_id", data.group_id).eq("user_id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var getGroup_createServerFn_handler = createServerRpc({
	id: "87acdc3241d8e830340e03482ca3a581226ce7156b95ffcfbbc51a60473abfee",
	name: "getGroup",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => getGroup.__executeServer(opts));
var getGroup = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(getGroup_createServerFn_handler, async ({ data, context }) => {
	const { client, role } = await assertGroupMember(context.supabase, data.id, context.userId);
	const [{ data: group, error: gErr }, { data: members, error: mErr }] = await Promise.all([client.from("study_groups").select("*").eq("id", data.id).single(), client.from("study_group_members").select("user_id, role, joined_at").eq("group_id", data.id).order("joined_at", { ascending: true })]);
	if (gErr) throw new Error(gErr.message);
	if (mErr) throw new Error(mErr.message);
	const memberIds = (members ?? []).map((m) => m.user_id);
	const [nameMap, problemBoardRes, streakBoardRes] = await Promise.all([
		resolveDisplayNames(context.supabase, memberIds),
		context.supabase.rpc("get_leaderboard", {
			_scope: "all",
			_metric: "problems"
		}),
		context.supabase.rpc("get_leaderboard", {
			_scope: "all",
			_metric: "streak"
		})
	]);
	const solvedMap = /* @__PURE__ */ new Map();
	for (const row of problemBoardRes.data ?? []) solvedMap.set(row.user_id, Number(row.score) || 0);
	const streakMap = /* @__PURE__ */ new Map();
	for (const row of streakBoardRes.data ?? []) streakMap.set(row.user_id, Number(row.score) || 0);
	return {
		group,
		myRole: role,
		isOwner: group.owner_id === context.userId,
		members: (members ?? []).map((m) => ({
			...m,
			profile: nameMap.get(m.user_id) ?? null,
			solvedCount: solvedMap.get(m.user_id) ?? 0,
			streakCount: streakMap.get(m.user_id) ?? 0
		}))
	};
});
var listGroupMessages_createServerFn_handler = createServerRpc({
	id: "f0f032991184bdd79bb7411fb3b6e1f74e336559c4f4a3a560f8efbf19ca8c7d",
	name: "listGroupMessages",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => listGroupMessages.__executeServer(opts));
var listGroupMessages = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ group_id: stringType().uuid() }).parse(input)).handler(listGroupMessages_createServerFn_handler, async ({ data, context }) => {
	await assertGroupMember(context.supabase, data.group_id, context.userId);
	const { data: posts, error } = await context.supabase.from("community_posts").select("*").eq("room", `group:${data.group_id}`).order("created_at", { ascending: false }).limit(50);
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
			created_at: p.created_at
		};
	});
});
var sendGroupMessage_createServerFn_handler = createServerRpc({
	id: "9a6a8620eec20f917d72cb9db1a46ee36cebf88912548c29a898e00772df7fa5",
	name: "sendGroupMessage",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => sendGroupMessage.__executeServer(opts));
var sendGroupMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	group_id: stringType().uuid(),
	content: stringType().trim().min(1).max(2e3)
}).parse(input)).handler(sendGroupMessage_createServerFn_handler, async ({ data, context }) => {
	await assertGroupMember(context.supabase, data.group_id, context.userId);
	const { data: post, error } = await context.supabase.from("community_posts").insert({
		author_id: context.userId,
		room: `group:${data.group_id}`,
		title: "Study Group Update",
		body: data.content
	}).select().single();
	if (error) throw new Error(error.message);
	return post;
});
var deleteGroupMessage_createServerFn_handler = createServerRpc({
	id: "b814891c32c6333af35cc714c88faee5d4ec274e53f19ff83f27def5178931fd",
	name: "deleteGroupMessage",
	filename: "src/lib/studyGroups.functions.ts"
}, (opts) => deleteGroupMessage.__executeServer(opts));
var deleteGroupMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	group_id: stringType().uuid(),
	message_id: stringType().uuid()
}).parse(input)).handler(deleteGroupMessage_createServerFn_handler, async ({ data, context }) => {
	await assertGroupMember(context.supabase, data.group_id, context.userId);
	const { error } = await context.supabase.from("community_posts").delete().eq("id", data.message_id).eq("room", `group:${data.group_id}`).eq("author_id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
//#endregion
export { createGroup_createServerFn_handler, deleteGroupMessage_createServerFn_handler, deleteGroup_createServerFn_handler, getGroup_createServerFn_handler, joinGroupByCode_createServerFn_handler, leaveGroup_createServerFn_handler, listGroupMessages_createServerFn_handler, listMyGroups_createServerFn_handler, sendGroupMessage_createServerFn_handler, updateGroup_createServerFn_handler };
