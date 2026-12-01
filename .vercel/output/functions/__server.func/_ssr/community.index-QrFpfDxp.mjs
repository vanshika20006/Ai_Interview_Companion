import { o as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@ai-sdk/react+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-CtX3ithx.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { A as Plus, Lt as ArrowUpDown, Mt as BookmarkCheck, N as PenLine, Ot as Building2, V as MessageCircle, Y as LoaderCircle, _ as Sparkles, d as Trash2, ht as CodeXml, jt as Bookmark, kt as Briefcase, l as Trophy, n as X, p as Tag, st as Flame, tt as Heart, vt as CircleQuestionMark, w as Search, x as Share2, yt as CircleCheck } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Button } from "./button-BkEeRci-.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-BWgZIuuK.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as supabase } from "./client-CHhZY1kc.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Markdown } from "../_libs/react-markdown+[...].mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as SUGGESTED_TAGS, i as ROOMS, n as POST_TEMPLATES, o as VERDICTS, r as POST_TYPES, t as DIFFICULTIES } from "./community-meta-WPD0ur7w.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Cyj8fg_M.mjs";
import { f as updatePost, i as deletePost, l as toggleLike, n as createPost, s as listPosts, u as toggleSavePost } from "./community.functions-DWIVbXfd.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community.index-QrFpfDxp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function getInitials(name) {
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
	return name.slice(0, 2).toUpperCase() || "ME";
}
function getVerdictBadgeClass(verdict) {
	switch (verdict) {
		case "Selected": return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
		case "Waitlisted": return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
		case "In Process": return "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30";
		case "Rejected": return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
	}
}
function CommunityPage() {
	const qc = useQueryClient();
	const fetchPosts = useServerFn(listPosts);
	const create = useServerFn(createPost);
	const edit = useServerFn(updatePost);
	const remove = useServerFn(deletePost);
	const like = useServerFn(toggleLike);
	const savePost = useServerFn(toggleSavePost);
	const [room, setRoom] = (0, import_react.useState)("All");
	const [search, setSearch] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)("latest");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [selectedTag, setSelectedTag] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editingPostId, setEditingPostId] = (0, import_react.useState)(null);
	const [composerTab, setComposerTab] = (0, import_react.useState)("write");
	const [newRoom, setNewRoom] = (0, import_react.useState)("DSA");
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [postType, setPostType] = (0, import_react.useState)("Discussion");
	const [company, setCompany] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)("");
	const [difficulty, setDifficulty] = (0, import_react.useState)("none");
	const [verdict, setVerdict] = (0, import_react.useState)("none");
	const [tags, setTags] = (0, import_react.useState)([]);
	const [tagInput, setTagInput] = (0, import_react.useState)("");
	const [deleteTargetId, setDeleteTargetId] = (0, import_react.useState)(null);
	const { data, isLoading } = useQuery({
		queryKey: [
			"posts",
			room,
			search,
			sort,
			filter,
			selectedTag
		],
		queryFn: () => fetchPosts({ data: {
			room: room === "All" ? void 0 : room,
			search: search.trim() || void 0,
			sort,
			filter,
			tag: selectedTag || void 0
		} })
	});
	(0, import_react.useEffect)(() => {
		const ch = supabase.channel("community-posts-feed").on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_posts"
		}, () => {
			qc.invalidateQueries({ queryKey: ["posts"] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "comments"
		}, () => {
			qc.invalidateQueries({ queryKey: ["posts"] });
		}).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [qc]);
	const resetComposer = (targetRoom) => {
		setEditingPostId(null);
		setComposerTab("write");
		setNewRoom(targetRoom ?? (room !== "All" ? room : "DSA"));
		setTitle("");
		setBody("");
		setPostType("Discussion");
		setCompany("");
		setRole("");
		setDifficulty("none");
		setVerdict("none");
		setTags([]);
		setTagInput("");
	};
	const openCreateModal = (templateId) => {
		resetComposer();
		if (templateId) {
			const tpl = POST_TEMPLATES.find((t) => t.id === templateId);
			if (tpl) {
				setNewRoom(tpl.room);
				setPostType(tpl.postType);
				setBody(tpl.body);
				setTags(tpl.defaultTags);
			}
		}
		setOpen(true);
	};
	const openEditModal = (post) => {
		setEditingPostId(post.id);
		setComposerTab("write");
		setNewRoom(ROOMS.includes(post.room) ? post.room : "General");
		setTitle(post.title);
		setBody(post.content);
		setPostType(post.meta.postType ?? "Discussion");
		setCompany(post.meta.company ?? "");
		setRole(post.meta.role ?? "");
		setDifficulty(post.meta.difficulty ?? "none");
		setVerdict(post.meta.verdict ?? "none");
		setTags(post.meta.tags ?? []);
		setTagInput("");
		setOpen(true);
	};
	const buildMetaPayload = () => ({
		postType,
		company: company.trim() || void 0,
		role: role.trim() || void 0,
		difficulty: difficulty === "none" ? void 0 : difficulty,
		verdict: verdict === "none" ? void 0 : verdict,
		tags: tags.length ? tags : void 0
	});
	const savePostMut = useMutation({
		mutationFn: () => {
			const meta = buildMetaPayload();
			if (editingPostId) return edit({ data: {
				id: editingPostId,
				room: newRoom,
				title,
				body,
				meta
			} });
			return create({ data: {
				room: newRoom,
				title,
				body,
				meta
			} });
		},
		onSuccess: () => {
			toast.success(editingPostId ? "Post updated!" : "Posted to Community!");
			setOpen(false);
			resetComposer();
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const deleteMut = useMutation({
		mutationFn: (id) => remove({ data: { id } }),
		onSuccess: () => {
			toast.success("Post deleted");
			setDeleteTargetId(null);
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const likeMut = useMutation({
		mutationFn: (args) => like({ data: args }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] })
	});
	const saveMut = useMutation({
		mutationFn: (args) => savePost({ data: args }),
		onSuccess: (_, vars) => {
			toast.success(vars.saved ? "Removed from saved" : "Saved to Bookmarks");
			qc.invalidateQueries({ queryKey: ["posts"] });
		}
	});
	const addTag = (raw) => {
		const clean = raw.trim().replace(/^#/, "");
		if (!clean || tags.length >= 6) return;
		if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) setTags([...tags, clean]);
		setTagInput("");
	};
	const insertCodeSnippet = () => {
		setBody((prev) => `${prev}${prev ? "\n\n" : ""}\`\`\`ts\n// Paste your code here\n\n\`\`\``);
		setComposerTab("write");
	};
	const copyPostLink = async (postId) => {
		const url = `${window.location.origin}/community/${postId}`;
		try {
			await navigator.clipboard.writeText(url);
			toast.success("Post link copied!");
		} catch {
			toast.error("Could not copy link");
		}
	};
	const posts = data?.posts ?? [];
	const roomCounts = data?.roomCounts ?? {};
	const trendingTags = data?.trendingTags ?? [];
	const topContributors = data?.topContributors ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Community"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Discuss DSA, share placement experiences, get AI & peer feedback, and learn together."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden sm:flex items-center gap-3 rounded-lg border bg-card px-3 py-1.5 text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: data?.totalPosts ?? 0
							}), " posts"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-px bg-border" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: data?.totalInteractions ?? 0
								}),
								" ",
								"interactions"
							] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => openCreateModal(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-2 h-4 w-4" }), " New post"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
				value: room,
				onValueChange: setRoom,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "flex flex-wrap h-auto gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "All",
						className: "gap-1.5",
						children: ["All", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "h-4 px-1.5 text-[10px]",
							children: roomCounts["All"] ?? 0
						})]
					}), ROOMS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: r,
						className: "gap-1.5",
						children: [r, (roomCounts[r] ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "h-4 px-1.5 text-[10px]",
							children: roomCounts[r]
						})]
					}, r))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[1fr_290px] lg:items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 sm:flex-row sm:items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "Search posts, companies, roles, or tags…",
									value: search,
									onChange: (e) => setSearch(e.target.value),
									className: "pl-9"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: filter,
									onValueChange: (v) => setFilter(v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "w-[125px]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "all",
											children: "All posts"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "saved",
											children: "Saved"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "mine",
											children: "My posts"
										})
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: sort,
									onValueChange: (v) => setSort(v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger, {
										className: "w-[155px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, { className: "mr-1.5 h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "latest",
											children: "Latest first"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "top",
											children: "Most liked"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "discussed",
											children: "Most discussed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "unanswered",
											children: "Needs answer"
										})
									] })]
								})]
							})]
						}),
						selectedTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Filtered by tag:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								className: "gap-1 pr-1",
								children: [
									"#",
									selectedTag,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedTag(""),
										className: "ml-1 rounded-full p-0.5 hover:bg-muted",
										"aria-label": "Clear tag filter",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
									})
								]
							})]
						}),
						isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-36 w-full rounded-xl" }, i))
						}) : !posts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "border-dashed",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-10 text-center space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-6 w-6" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-medium",
											children: search || selectedTag || filter !== "all" || sort === "unanswered" ? "No matching discussions found" : `Be the first to start a conversation in ${room}`
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground max-w-md mx-auto",
											children: search || selectedTag ? "Try clearing your search or tag filters, or launch a new thread below." : "Kick things off with a quick template — ask a DSA question, share your placement interview rounds, or request a resume critique."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap justify-center gap-2 pt-1",
										children: POST_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "outline",
											size: "sm",
											onClick: () => openCreateModal(tpl.id),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-3.5 w-3.5" }),
												" ",
												tpl.label
											]
										}, tpl.id))
									})
								]
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: posts.map((p) => {
								const authorName = p.author?.display_name || "Member";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
									className: "transition hover:shadow-md",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
										className: "pb-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2.5 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary",
														children: getInitials(authorName)
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "min-w-0",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-wrap items-center gap-1.5 text-xs",
															children: [
																p.author?.username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
																	to: "/u/$username",
																	params: { username: p.author.username },
																	className: "font-medium text-foreground hover:underline",
																	children: authorName
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-medium text-foreground",
																	children: authorName
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-muted-foreground",
																	children: "·"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-muted-foreground",
																	children: formatDistanceToNow(new Date(p.created_at), { addSuffix: true })
																})
															]
														})
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center justify-end gap-1.5 shrink-0",
													children: [
														p.meta.acceptedCommentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
															className: "gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), " Solved"]
														}),
														p.meta.postType && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "outline",
															className: "text-[10px]",
															children: p.meta.postType
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															variant: "secondary",
															className: "text-[10px]",
															children: p.room
														})
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
												className: "text-base pt-1.5 leading-snug",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
													to: "/community/$postId",
													params: { postId: p.id },
													className: "hover:underline hover:text-primary transition-colors",
													children: p.title
												})
											}),
											(p.meta.company || p.meta.role || p.meta.difficulty || p.meta.verdict || p.meta.tags && p.meta.tags.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 pt-1",
												children: [
													p.meta.company && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														variant: "outline",
														className: "gap-1 text-[11px] font-normal cursor-pointer hover:bg-muted",
														onClick: () => setSelectedTag(p.meta.company ?? ""),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-3 w-3 text-muted-foreground" }), p.meta.company]
													}),
													p.meta.role && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
														variant: "outline",
														className: "gap-1 text-[11px] font-normal",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-3 w-3 text-muted-foreground" }), p.meta.role]
													}),
													p.meta.difficulty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														className: "text-[11px] font-normal",
														children: p.meta.difficulty
													}),
													p.meta.verdict && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														className: `text-[11px] font-medium ${getVerdictBadgeClass(p.meta.verdict)}`,
														children: p.meta.verdict
													}),
													p.meta.tags?.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSelectedTag(t),
														className: "rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors",
														children: ["#", t]
													}, t))
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
										className: "space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground line-clamp-3 whitespace-pre-line",
											children: p.content.replace(/[#*`>]/g, "")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2 pt-1 border-t",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														size: "sm",
														variant: "ghost",
														className: "h-8 gap-1.5 px-2.5",
														onClick: () => likeMut.mutate({
															post_id: p.id,
															liked: p.liked
														}),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `h-3.5 w-3.5 ${p.liked ? "fill-primary text-primary" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.like_count })]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														className: "h-8 gap-1.5 px-2.5",
														asChild: true,
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
															to: "/community/$postId",
															params: { postId: p.id },
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.comment_count })]
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														className: "h-8 px-2.5",
														onClick: () => saveMut.mutate({
															post_id: p.id,
															saved: p.saved
														}),
														title: p.saved ? "Unsave post" : "Save post",
														children: p.saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "h-3.5 w-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "h-3.5 w-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														size: "sm",
														variant: "ghost",
														className: "h-8 px-2.5",
														onClick: () => copyPostLink(p.id),
														title: "Copy link",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-3.5 w-3.5" })
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [p.isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-8 px-2 text-muted-foreground hover:text-foreground",
													onClick: () => openEditModal(p),
													title: "Edit post",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3.5 w-3.5" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-8 px-2 text-muted-foreground hover:text-destructive",
													onClick: () => setDeleteTargetId(p.id),
													title: "Delete post",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-8 text-xs",
													asChild: true,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
														to: "/community/$postId",
														params: { postId: p.id },
														children: "Open thread →"
													})
												})]
											})]
										})]
									})]
								}, p.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " Quick Post Templates"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "grid gap-1.5",
							children: POST_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								className: "justify-start text-xs h-8",
								onClick: () => openCreateModal(tpl.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-3.5 w-3.5 text-primary" }), tpl.label]
							}, tpl.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "h-4 w-4 text-amber-500" }), " Trending Topics"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: trendingTags.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: trendingTags.map(({ tag, count }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedTag(selectedTag === tag ? "" : tag),
								className: `inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors ${selectedTag === tag ? "bg-primary text-primary-foreground border-primary" : "bg-muted/50 hover:bg-muted text-foreground"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["#", tag] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "opacity-70 text-[10px]",
									children: [
										"(",
										count,
										")"
									]
								})]
							}, tag))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Tags & company names from posts will appear here as discussions grow."
						}) })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "h-4 w-4 text-primary" }), " Active Contributors"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
							className: "space-y-2.5",
							children: topContributors.length ? topContributors.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "w-4 text-muted-foreground font-medium",
											children: ["#", idx + 1]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary",
											children: getInitials(c.author.display_name)
										}),
										c.author.username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/u/$username",
											params: { username: c.author.username },
											className: "truncate font-medium hover:underline",
											children: c.author.display_name
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate font-medium",
											children: c.author.display_name
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground shrink-0",
									children: [
										c.posts,
										"p · ",
										c.likes,
										"♥"
									]
								})]
							}, c.author.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Post questions or help peers to appear on the community board."
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-4 w-4 text-muted-foreground" }), " Community Tips"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-1.5 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "• Use Markdown code blocks for DSA snippets." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "• Tag company & role when sharing interview rounds." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "• Open any thread to trigger AI Mentor insights." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "• Mark helpful peer replies as Solved ✓." })
							]
						})] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open,
				onOpenChange: (isOpen) => {
					setOpen(isOpen);
					if (!isOpen) resetComposer();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-2xl max-h-[90vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: editingPostId ? "Edit post" : "Create community post" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Supports Markdown formatting, fenced code blocks, and optional placement tags." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								!editingPostId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted-foreground mr-1",
										children: "Templates:"
									}), POST_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										className: "h-7 text-xs",
										onClick: () => {
											setNewRoom(tpl.room);
											setPostType(tpl.postType);
											setBody(tpl.body);
											setTags(tpl.defaultTags);
										},
										children: tpl.label
									}, tpl.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Room"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: newRoom,
											onValueChange: (v) => setNewRoom(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ROOMS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: r,
												children: r
											}, r)) })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Post Type"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: postType,
											onValueChange: (v) => setPostType(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: POST_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: t,
												children: t
											}, t)) })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "Clear, specific title (e.g., Amazon SDE-1 OA + 2 Technical Rounds)",
									value: title,
									onChange: (e) => setTitle(e.target.value),
									maxLength: 200
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											placeholder: "Company (opt.)",
											value: company,
											onChange: (e) => setCompany(e.target.value),
											maxLength: 60
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											placeholder: "Role (opt.)",
											value: role,
											onChange: (e) => setRole(e.target.value),
											maxLength: 80
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: difficulty,
											onValueChange: (v) => setDifficulty(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Difficulty" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "none",
												children: "Difficulty (opt.)"
											}), DIFFICULTIES.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: d,
												children: d
											}, d))] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: verdict,
											onValueChange: (v) => setVerdict(v),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Verdict" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "none",
												children: "Verdict (opt.)"
											}), VERDICTS.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: v,
												children: v
											}, v))] })]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
											value: composerTab,
											onValueChange: (v) => setComposerTab(v),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
												className: "h-8",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
													value: "write",
													className: "text-xs h-6",
													children: "Write"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
													value: "preview",
													className: "text-xs h-6",
													children: "Preview"
												})]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "ghost",
											size: "sm",
											className: "h-7 text-xs gap-1",
											onClick: insertCodeSnippet,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "h-3.5 w-3.5" }), " Insert code"]
										})]
									}), composerTab === "write" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 8,
										placeholder: "Write your post in Markdown… Share context, code, or questions.",
										value: body,
										onChange: (e) => setBody(e.target.value),
										maxLength: 8e3
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "min-h-[190px] max-h-[300px] overflow-y-auto rounded-md border bg-muted/30 p-3 prose prose-sm dark:prose-invert max-w-none",
										children: body.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { children: body }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground italic",
											children: "Nothing to preview yet."
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-3.5 w-3.5 text-muted-foreground" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													placeholder: "Add tags (press Enter, max 6)…",
													value: tagInput,
													onChange: (e) => setTagInput(e.target.value),
													onKeyDown: (e) => {
														if (e.key === "Enter" || e.key === ",") {
															e.preventDefault();
															addTag(tagInput);
														}
													},
													className: "h-8 text-xs"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													variant: "secondary",
													size: "sm",
													className: "h-8 text-xs",
													onClick: () => addTag(tagInput),
													disabled: !tagInput.trim() || tags.length >= 6,
													children: "Add"
												})
											]
										}),
										tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1.5",
											children: tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
												variant: "secondary",
												className: "gap-1 pr-1 text-xs",
												children: [
													"#",
													t,
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setTags(tags.filter((x) => x !== t)),
														className: "rounded-full p-0.5 hover:bg-muted",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
													})
												]
											}, t))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1",
											children: SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => addTag(t),
												className: "rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground",
												children: ["+ ", t]
											}, t))
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => savePostMut.mutate(),
							disabled: savePostMut.isPending || title.trim().length < 3 || body.trim().length < 5,
							children: [savePostMut.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), editingPostId ? "Save changes" : "Publish post"]
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!deleteTargetId,
				onOpenChange: (isOpen) => !isOpen && setDeleteTargetId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this post?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "This action permanently removes your post and all its comments." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Cancel" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => deleteTargetId && deleteMut.mutate(deleteTargetId),
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: deleteMut.isPending ? "Deleting..." : "Delete"
				})] })] })
			})
		]
	});
}
//#endregion
export { CommunityPage as component };
