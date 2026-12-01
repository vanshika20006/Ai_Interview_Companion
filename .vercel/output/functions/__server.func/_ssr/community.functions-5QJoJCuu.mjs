import { a as generateText } from "../_libs/@ai-sdk/react+[...].mjs";
import { l as createServerFn } from "./esm-DfWlTJug.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-8cCqfduu.mjs";
import { dt as enumType, ht as stringType, lt as arrayType, pt as objectType, ut as booleanType } from "../_libs/@ai-sdk/gateway+[...].mjs";
import { t as createServerRpc } from "./createServerRpc-WyeGlzP8.mjs";
import { t as createAiProvider } from "./ai-provider.server-JuGv6z_M.mjs";
import { c as encodePostBody, i as ROOMS, o as VERDICTS, r as POST_TYPES, s as decodePostBody, t as DIFFICULTIES } from "./community-meta-WPD0ur7w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community.functions-5QJoJCuu.js
var PostMetaSchema = objectType({
	postType: enumType(POST_TYPES).optional(),
	company: stringType().max(60).optional(),
	role: stringType().max(80).optional(),
	difficulty: enumType(DIFFICULTIES).optional(),
	verdict: enumType(VERDICTS).optional(),
	tags: arrayType(stringType().max(32)).max(6).optional(),
	acceptedCommentId: stringType().uuid().optional()
}).optional();
async function resolveAuthorMap(supabase, authorIds) {
	const uniqueIds = Array.from(new Set(authorIds.filter(Boolean)));
	const pmap = /* @__PURE__ */ new Map();
	if (!uniqueIds.length) return pmap;
	const { data: names } = await supabase.rpc("get_display_names", { _ids: uniqueIds });
	for (const n of names ?? []) pmap.set(n.user_id, {
		id: n.user_id,
		display_name: n.display_name || "Anonymous",
		username: n.username ?? null
	});
	return pmap;
}
var listPosts_createServerFn_handler = createServerRpc({
	id: "94e899766a0c721d1b8724465f14dd02daf9582ba9fd2807659763bd59bbc446",
	name: "listPosts",
	filename: "src/lib/community.functions.ts"
}, (opts) => listPosts.__executeServer(opts));
var listPosts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	room: stringType().optional(),
	search: stringType().optional(),
	sort: enumType([
		"latest",
		"top",
		"discussed",
		"unanswered"
	]).optional(),
	filter: enumType([
		"all",
		"saved",
		"mine"
	]).optional(),
	tag: stringType().optional()
}).parse(input ?? {})).handler(listPosts_createServerFn_handler, async ({ data, context }) => {
	const { data: allPosts, error } = await context.supabase.from("community_posts").select("*").order("created_at", { ascending: false }).limit(200);
	if (error) throw new Error(error.message);
	const rawPosts = (allPosts ?? []).filter((p) => !p.room.startsWith("group:"));
	const ids = rawPosts.map((p) => p.id);
	const authorIds = Array.from(new Set(rawPosts.map((p) => p.author_id)));
	const [pmap, { data: myLikes }, { data: mySaves }] = await Promise.all([
		resolveAuthorMap(context.supabase, authorIds),
		ids.length ? context.supabase.from("post_likes").select("post_id").eq("user_id", context.userId).in("post_id", ids) : Promise.resolve({ data: [] }),
		ids.length ? context.supabase.from("saved_posts").select("post_id").eq("user_id", context.userId).in("post_id", ids) : Promise.resolve({ data: [] })
	]);
	const liked = new Set((myLikes ?? []).map((l) => l.post_id));
	const saved = new Set((mySaves ?? []).map((s) => s.post_id));
	const roomCounts = { All: rawPosts.length };
	for (const r of ROOMS) roomCounts[r] = 0;
	const tagCounts = /* @__PURE__ */ new Map();
	const contributorStats = /* @__PURE__ */ new Map();
	let filtered = rawPosts.map((p) => {
		const decoded = decodePostBody(p.body);
		const author = pmap.get(p.author_id) ?? {
			id: p.author_id,
			display_name: "Member",
			username: null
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
		const prev = contributorStats.get(p.author_id) ?? {
			author,
			posts: 0,
			likes: 0
		};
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
			isAuthor: p.author_id === context.userId
		};
	});
	if (data.room && data.room !== "All") filtered = filtered.filter((p) => p.room === data.room);
	if (data.filter === "saved") filtered = filtered.filter((p) => p.saved);
	else if (data.filter === "mine") filtered = filtered.filter((p) => p.isAuthor);
	if (data.tag?.trim()) {
		const needle = data.tag.trim().toLowerCase();
		filtered = filtered.filter((p) => (p.meta.tags ?? []).some((t) => t.toLowerCase() === needle) || p.meta.company?.toLowerCase() === needle);
	}
	if (data.search?.trim()) {
		const q = data.search.trim().toLowerCase();
		filtered = filtered.filter((p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) || p.meta.company?.toLowerCase().includes(q) || p.meta.role?.toLowerCase().includes(q) || (p.meta.tags ?? []).some((t) => t.toLowerCase().includes(q)));
	}
	const sortMode = data.sort ?? "latest";
	if (sortMode === "unanswered") filtered = filtered.filter((p) => p.comment_count === 0);
	else if (sortMode === "top") filtered = [...filtered].sort((a, b) => b.like_count - a.like_count || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	else if (sortMode === "discussed") filtered = [...filtered].sort((a, b) => b.comment_count - a.comment_count || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	const trendingTags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([tag, count]) => ({
		tag,
		count
	}));
	const topContributors = Array.from(contributorStats.values()).sort((a, b) => b.posts * 3 + b.likes - (a.posts * 3 + a.likes)).slice(0, 5);
	return {
		posts: filtered,
		roomCounts,
		trendingTags,
		topContributors,
		totalPosts: rawPosts.length,
		totalInteractions: rawPosts.reduce((acc, p) => acc + p.like_count + p.comment_count, 0)
	};
});
var getPost_createServerFn_handler = createServerRpc({
	id: "3dd27fa7fc60e8552afa360b16b366e8bc4fa9a37819fdad602b9d123b745c88",
	name: "getPost",
	filename: "src/lib/community.functions.ts"
}, (opts) => getPost.__executeServer(opts));
var getPost = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(getPost_createServerFn_handler, async ({ data, context }) => {
	const { data: post, error } = await context.supabase.from("community_posts").select("*").eq("id", data.id).single();
	if (error) throw new Error(error.message);
	if (post.room.startsWith("group:")) throw new Error("Post not found");
	const { data: comments } = await context.supabase.from("comments").select("*").eq("post_id", data.id).order("created_at", { ascending: true });
	const authorIds = Array.from(new Set([post.author_id, ...(comments ?? []).map((c) => c.author_id)]));
	const [pmap, { data: like }, { data: save }] = await Promise.all([
		resolveAuthorMap(context.supabase, authorIds),
		context.supabase.from("post_likes").select("post_id").eq("user_id", context.userId).eq("post_id", data.id).maybeSingle(),
		context.supabase.from("saved_posts").select("post_id").eq("user_id", context.userId).eq("post_id", data.id).maybeSingle()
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
				username: null
			},
			liked: !!like,
			saved: !!save,
			isAuthor: post.author_id === context.userId
		},
		comments: (comments ?? []).map((c) => ({
			...c,
			author: pmap.get(c.author_id) ?? {
				id: c.author_id,
				display_name: "Member",
				username: null
			},
			isAuthor: c.author_id === context.userId
		})),
		liked: !!like,
		saved: !!save
	};
});
var createPost_createServerFn_handler = createServerRpc({
	id: "ac184656e59f24eca82ff88ae9a59c2b81bf4604b4cb9f0c0ce779dec4364845",
	name: "createPost",
	filename: "src/lib/community.functions.ts"
}, (opts) => createPost.__executeServer(opts));
var createPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	room: enumType(ROOMS),
	title: stringType().trim().min(3).max(200),
	body: stringType().trim().min(5).max(8e3),
	meta: PostMetaSchema
}).parse(input)).handler(createPost_createServerFn_handler, async ({ data, context }) => {
	const encodedBody = encodePostBody(data.body, data.meta);
	const { data: row, error } = await context.supabase.from("community_posts").insert({
		author_id: context.userId,
		room: data.room,
		title: data.title,
		body: encodedBody
	}).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var updatePost_createServerFn_handler = createServerRpc({
	id: "02c79b45ae856892cd9ec3fec5a8a3dfa8b1f6eca1a77c8028dff8d0355fbd5c",
	name: "updatePost",
	filename: "src/lib/community.functions.ts"
}, (opts) => updatePost.__executeServer(opts));
var updatePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	room: enumType(ROOMS),
	title: stringType().trim().min(3).max(200),
	body: stringType().trim().min(5).max(8e3),
	meta: PostMetaSchema
}).parse(input)).handler(updatePost_createServerFn_handler, async ({ data, context }) => {
	const encodedBody = encodePostBody(data.body, data.meta);
	const { data: row, error } = await context.supabase.from("community_posts").update({
		room: data.room,
		title: data.title,
		body: encodedBody,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.id).eq("author_id", context.userId).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deletePost_createServerFn_handler = createServerRpc({
	id: "33a840fe54417485442a3a931edf6f46cd8738b8628b0a002f2cd4458feb13a5",
	name: "deletePost",
	filename: "src/lib/community.functions.ts"
}, (opts) => deletePost.__executeServer(opts));
var deletePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(deletePost_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("community_posts").delete().eq("id", data.id).eq("author_id", context.userId);
	if (error) throw new Error(error.message);
	await context.supabase.from("bookmarks").delete().eq("user_id", context.userId).eq("item_type", "post").eq("item_id", data.id);
	return { ok: true };
});
var toggleAcceptedComment_createServerFn_handler = createServerRpc({
	id: "9dda988e0afcfe99def8830bf59649133c30d2ec6434509fba2b1946210630fa",
	name: "toggleAcceptedComment",
	filename: "src/lib/community.functions.ts"
}, (opts) => toggleAcceptedComment.__executeServer(opts));
var toggleAcceptedComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	comment_id: stringType().uuid()
}).parse(input)).handler(toggleAcceptedComment_createServerFn_handler, async ({ data, context }) => {
	const { data: post, error: fetchErr } = await context.supabase.from("community_posts").select("id, author_id, body").eq("id", data.post_id).single();
	if (fetchErr || !post) throw new Error("Post not found");
	if (post.author_id !== context.userId) throw new Error("Only the post author can accept an answer.");
	const decoded = decodePostBody(post.body);
	const nextAccepted = decoded.meta.acceptedCommentId === data.comment_id ? void 0 : data.comment_id;
	const nextMeta = {
		...decoded.meta,
		acceptedCommentId: nextAccepted
	};
	const encodedBody = encodePostBody(decoded.content, nextMeta);
	const { error } = await context.supabase.from("community_posts").update({
		body: encodedBody,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.post_id).eq("author_id", context.userId);
	if (error) throw new Error(error.message);
	return { acceptedCommentId: nextAccepted ?? null };
});
var addComment_createServerFn_handler = createServerRpc({
	id: "4432f076204f77c063c07fcf1cf87adfb73c5010426695f7f5e7d212edbace24",
	name: "addComment",
	filename: "src/lib/community.functions.ts"
}, (opts) => addComment.__executeServer(opts));
var addComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	body: stringType().trim().min(1).max(4e3)
}).parse(input)).handler(addComment_createServerFn_handler, async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("comments").insert({
		post_id: data.post_id,
		author_id: context.userId,
		body: data.body
	}).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var updateComment_createServerFn_handler = createServerRpc({
	id: "8eb97d653047258a81048bdb5b26227505bed0022e8c307d80076d6ae08ca18f",
	name: "updateComment",
	filename: "src/lib/community.functions.ts"
}, (opts) => updateComment.__executeServer(opts));
var updateComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	body: stringType().trim().min(1).max(4e3)
}).parse(input)).handler(updateComment_createServerFn_handler, async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("comments").update({ body: data.body }).eq("id", data.id).eq("author_id", context.userId).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteComment_createServerFn_handler = createServerRpc({
	id: "5dfb6f1137f4c790c76a182eab0135e5fe53ec7ac05b09c999d6614bb1dd330f",
	name: "deleteComment",
	filename: "src/lib/community.functions.ts"
}, (opts) => deleteComment.__executeServer(opts));
var deleteComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(deleteComment_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("comments").delete().eq("id", data.id).eq("author_id", context.userId);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var toggleLike_createServerFn_handler = createServerRpc({
	id: "504d31aec5fccb900c5e50d7e77f296d6e2f30914f697a9a5b4c6c016722211d",
	name: "toggleLike",
	filename: "src/lib/community.functions.ts"
}, (opts) => toggleLike.__executeServer(opts));
var toggleLike = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	liked: booleanType()
}).parse(input)).handler(toggleLike_createServerFn_handler, async ({ data, context }) => {
	if (data.liked) await context.supabase.from("post_likes").delete().eq("post_id", data.post_id).eq("user_id", context.userId);
	else await context.supabase.from("post_likes").insert({
		post_id: data.post_id,
		user_id: context.userId
	});
	return { ok: true };
});
var toggleSavePost_createServerFn_handler = createServerRpc({
	id: "1a3414d687c3912b75e3fcad8d90e1dfb27432ce41fbb212c82b760eee6c7563",
	name: "toggleSavePost",
	filename: "src/lib/community.functions.ts"
}, (opts) => toggleSavePost.__executeServer(opts));
var toggleSavePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	saved: booleanType()
}).parse(input)).handler(toggleSavePost_createServerFn_handler, async ({ data, context }) => {
	if (data.saved) {
		await context.supabase.from("saved_posts").delete().eq("post_id", data.post_id).eq("user_id", context.userId);
		await context.supabase.from("bookmarks").delete().eq("user_id", context.userId).eq("item_type", "post").eq("item_id", data.post_id);
	} else {
		await context.supabase.from("saved_posts").insert({
			post_id: data.post_id,
			user_id: context.userId
		});
		const { data: post } = await context.supabase.from("community_posts").select("title, room").eq("id", data.post_id).maybeSingle();
		if (post) await context.supabase.from("bookmarks").upsert({
			user_id: context.userId,
			item_type: "post",
			item_id: data.post_id,
			title: post.title,
			subtitle: post.room ? `Room: ${post.room}` : "Community",
			url: `/community/${data.post_id}`
		}, { onConflict: "user_id,item_type,item_id" });
	}
	return { ok: true };
});
var generateAiPostInsight_createServerFn_handler = createServerRpc({
	id: "173c137584f67651a7da8c90defde6865ea91bd34ca92980616559d85f9db1d5",
	name: "generateAiPostInsight",
	filename: "src/lib/community.functions.ts"
}, (opts) => generateAiPostInsight.__executeServer(opts));
var generateAiPostInsight = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ post_id: stringType().uuid() }).parse(input)).handler(generateAiPostInsight_createServerFn_handler, async ({ data, context }) => {
	const { data: post, error } = await context.supabase.from("community_posts").select("id, room, title, body").eq("id", data.post_id).single();
	if (error || !post) throw new Error("Post not found");
	const decoded = decodePostBody(post.body);
	const key = process.env.GEMINI_API_KEY || process.env.LOVABLE_API_KEY;
	if (!key) throw new Error("AI Mentor is unavailable because the API key is not configured.");
	const { text } = await generateText({
		model: createAiProvider(key)("google/gemini-2.5-flash"),
		system: "You are Placement AI's Senior Technical Mentor inside the student Community Forum. Give a concise, high-signal, actionable response in clean Markdown (with sections like **Key Takeaways**, **Approach / Hint**, or **Action Items**). Tailor your advice to the post room (DSA, Resume Review, Mock Interview, Placement Experience, or General). Keep it under 300 words.",
		prompt: `Room: ${post.room}\nTitle: ${post.title}\nTags: ${(decoded.meta.tags ?? []).join(", ") || "None"}\nCompany: ${decoded.meta.company ?? "N/A"}\n\nPost Content:\n${decoded.content.slice(0, 6e3)}`
	});
	return { insight: text.trim() };
});
//#endregion
export { addComment_createServerFn_handler, createPost_createServerFn_handler, deleteComment_createServerFn_handler, deletePost_createServerFn_handler, generateAiPostInsight_createServerFn_handler, getPost_createServerFn_handler, listPosts_createServerFn_handler, toggleAcceptedComment_createServerFn_handler, toggleLike_createServerFn_handler, toggleSavePost_createServerFn_handler, updateComment_createServerFn_handler, updatePost_createServerFn_handler };
