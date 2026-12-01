import { o as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@ai-sdk/react+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-CtX3ithx.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { C as Send, D as Reply, Mt as BookmarkCheck, N as PenLine, Ot as Building2, Y as LoaderCircle, _ as Sparkles, d as Trash2, ht as CodeXml, jt as Bookmark, kt as Briefcase, n as X, tt as Heart, wt as Check, x as Share2, yt as CircleCheck, zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Button } from "./button-BkEeRci-.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as supabase } from "./client-CHhZY1kc.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Markdown } from "../_libs/react-markdown+[...].mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as ROOMS } from "./community-meta-WPD0ur7w.mjs";
import { t as Route } from "./community._postId-CH_mfIwF.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Cyj8fg_M.mjs";
import { a as generateAiPostInsight, c as toggleAcceptedComment, d as updateComment, f as updatePost, i as deletePost, l as toggleLike, o as getPost, r as deleteComment, t as addComment, u as toggleSavePost } from "./community.functions-DWIVbXfd.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community._postId-BAei5PMs.js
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
function PostPage() {
	const { postId } = Route.useParams();
	const navigate = useNavigate();
	const qc = useQueryClient();
	const commentBoxRef = (0, import_react.useRef)(null);
	const fetchPost = useServerFn(getPost);
	const add = useServerFn(addComment);
	const editCommentFn = useServerFn(updateComment);
	const removeCommentFn = useServerFn(deleteComment);
	const like = useServerFn(toggleLike);
	const savePost = useServerFn(toggleSavePost);
	const editPostFn = useServerFn(updatePost);
	const removePostFn = useServerFn(deletePost);
	const acceptFn = useServerFn(toggleAcceptedComment);
	const aiInsightFn = useServerFn(generateAiPostInsight);
	const [body, setBody] = (0, import_react.useState)("");
	const [aiInsight, setAiInsight] = (0, import_react.useState)(null);
	const [editOpen, setEditOpen] = (0, import_react.useState)(false);
	const [editRoom, setEditRoom] = (0, import_react.useState)("DSA");
	const [editTitle, setEditTitle] = (0, import_react.useState)("");
	const [editBody, setEditBody] = (0, import_react.useState)("");
	const [deleteOpen, setDeleteOpen] = (0, import_react.useState)(false);
	const [editingCommentId, setEditingCommentId] = (0, import_react.useState)(null);
	const [editingCommentText, setEditingCommentText] = (0, import_react.useState)("");
	const { data, isLoading } = useQuery({
		queryKey: ["post", postId],
		queryFn: () => fetchPost({ data: { id: postId } })
	});
	(0, import_react.useEffect)(() => {
		const ch = supabase.channel(`post-${postId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "comments",
			filter: `post_id=eq.${postId}`
		}, () => {
			qc.invalidateQueries({ queryKey: ["post", postId] });
		}).on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "community_posts",
			filter: `id=eq.${postId}`
		}, () => {
			qc.invalidateQueries({ queryKey: ["post", postId] });
		}).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [postId, qc]);
	const addMut = useMutation({
		mutationFn: () => add({ data: {
			post_id: postId,
			body
		} }),
		onSuccess: () => {
			setBody("");
			toast.success("Reply added");
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const editCommentMut = useMutation({
		mutationFn: (vars) => editCommentFn({ data: vars }),
		onSuccess: () => {
			setEditingCommentId(null);
			setEditingCommentText("");
			toast.success("Comment updated");
			qc.invalidateQueries({ queryKey: ["post", postId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const deleteCommentMut = useMutation({
		mutationFn: (id) => removeCommentFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Comment deleted");
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const likeMut = useMutation({
		mutationFn: () => like({ data: {
			post_id: postId,
			liked: !!data?.liked
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		}
	});
	const saveMut = useMutation({
		mutationFn: () => savePost({ data: {
			post_id: postId,
			saved: !!data?.saved
		} }),
		onSuccess: () => {
			toast.success(data?.saved ? "Removed from saved" : "Saved to Bookmarks");
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		}
	});
	const acceptMut = useMutation({
		mutationFn: (comment_id) => acceptFn({ data: {
			post_id: postId,
			comment_id
		} }),
		onSuccess: (res) => {
			toast.success(res.acceptedCommentId ? "Marked as Solved answer!" : "Removed accepted answer");
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const editPostMut = useMutation({
		mutationFn: () => editPostFn({ data: {
			id: postId,
			room: editRoom,
			title: editTitle,
			body: editBody,
			meta: data?.post.meta
		} }),
		onSuccess: () => {
			toast.success("Post updated");
			setEditOpen(false);
			qc.invalidateQueries({ queryKey: ["post", postId] });
			qc.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const deletePostMut = useMutation({
		mutationFn: () => removePostFn({ data: { id: postId } }),
		onSuccess: () => {
			toast.success("Post deleted");
			qc.invalidateQueries({ queryKey: ["posts"] });
			navigate({ to: "/community" });
		},
		onError: (e) => toast.error(e.message)
	});
	const aiInsightMut = useMutation({
		mutationFn: () => aiInsightFn({ data: { post_id: postId } }),
		onSuccess: (res) => setAiInsight(res.insight),
		onError: (e) => toast.error(e.message)
	});
	const handleReplyTo = (authorName) => {
		setBody((prev) => `${prev ? `${prev}\n` : ""}@${authorName} `);
		commentBoxRef.current?.focus();
	};
	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			toast.success("Thread link copied!");
		} catch {
			toast.error("Failed to copy link");
		}
	};
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-44 w-full rounded-xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64 w-full rounded-xl" })]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "ghost",
			size: "sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/community",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1.5 h-4 w-4" }), " Back to Community"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-8 text-center text-sm text-muted-foreground",
			children: "Discussion not found or may have been deleted."
		}) })]
	});
	const { post, comments } = data;
	const authorName = post.author?.display_name || "Member";
	const acceptedId = post.meta.acceptedCommentId;
	const sortedComments = [...comments].sort((a, b) => {
		if (a.id === acceptedId) return -1;
		if (b.id === acceptedId) return 1;
		return 0;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "ghost",
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/community",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1.5 h-4 w-4" }), " Back to Community"]
					})
				}), post.isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							setEditRoom(ROOMS.includes(post.room) ? post.room : "General");
							setEditTitle(post.title);
							setEditBody(post.content);
							setEditOpen(true);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "mr-1.5 h-3.5 w-3.5" }), " Edit"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						className: "text-destructive hover:text-destructive",
						onClick: () => setDeleteOpen(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "mr-1.5 h-3.5 w-3.5" }), " Delete"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary",
								children: getInitials(authorName)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-medium",
								children: post.author?.username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/u/$username",
									params: { username: post.author.username },
									className: "hover:underline",
									children: authorName
								}) : authorName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, {
								className: "text-xs",
								children: ["Posted ", formatDistanceToNow(new Date(post.created_at), { addSuffix: true })]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-1.5",
							children: [
								acceptedId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									className: "gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), " Solved"]
								}),
								post.meta.postType && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: post.meta.postType
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									children: post.room
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-xl leading-snug",
						children: post.title
					}),
					(post.meta.company || post.meta.role || post.meta.difficulty || post.meta.verdict || post.meta.tags && post.meta.tags.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							post.meta.company && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "gap-1 font-normal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-3 w-3 text-muted-foreground" }), post.meta.company]
							}),
							post.meta.role && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "gap-1 font-normal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-3 w-3 text-muted-foreground" }), post.meta.role]
							}),
							post.meta.difficulty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "font-normal",
								children: post.meta.difficulty
							}),
							post.meta.verdict && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: `font-medium ${getVerdictBadgeClass(post.meta.verdict)}`,
								children: post.meta.verdict
							}),
							post.meta.tags?.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground",
								children: ["#", t]
							}, t))
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose prose-sm dark:prose-invert max-w-none break-words",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { children: post.content })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-t pt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								className: "gap-1.5",
								onClick: () => likeMut.mutate(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `h-4 w-4 ${data.liked ? "fill-primary text-primary" : ""}` }), post.like_count]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								className: "gap-1.5",
								onClick: () => saveMut.mutate(),
								children: [data.saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "h-4 w-4" }), data.saved ? "Saved" : "Save"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								className: "gap-1.5",
								onClick: copyLink,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-4 w-4" }), " Share"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "secondary",
						className: "gap-1.5",
						onClick: () => aiInsightMut.mutate(),
						disabled: aiInsightMut.isPending,
						children: [aiInsightMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5 text-primary" }), aiInsight ? "Refresh AI Mentor" : "Ask AI Mentor"]
					})]
				})]
			})] }),
			aiInsight && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-primary/30 bg-primary/5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "flex items-center gap-2 text-sm text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " AI Mentor Insights"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							className: "h-6 w-6",
							onClick: () => setAiInsight(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose prose-sm dark:prose-invert max-w-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { children: aiInsight })
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					"Discussion (",
					comments.length,
					")"
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						ref: commentBoxRef,
						rows: 3,
						placeholder: "Write a helpful reply (supports Markdown & code blocks)…",
						value: body,
						onChange: (e) => setBody(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							className: "h-7 text-xs gap-1",
							onClick: () => setBody((prev) => `${prev}${prev ? "\n" : ""}\`\`\`ts\n// code\n\`\`\``),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "h-3.5 w-3.5" }), " Add code snippet"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							onClick: () => addMut.mutate(),
							disabled: addMut.isPending || !body.trim(),
							children: [addMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "mr-1.5 h-3.5 w-3.5" }), "Post reply"]
						})]
					})]
				}), !sortedComments.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-center text-sm text-muted-foreground",
					children: "No replies yet. Be the first to help or share your thoughts!"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: sortedComments.map((c) => {
						const cAuthor = c.author?.display_name || "Member";
						const isAccepted = c.id === acceptedId;
						const isEditing = editingCommentId === c.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-lg border p-3.5 transition-colors ${isAccepted ? "border-emerald-500/40 bg-emerald-500/5" : "bg-muted/30"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary",
											children: getInitials(cAuthor)
										}),
										c.author?.username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/u/$username",
											params: { username: c.author.username },
											className: "font-medium hover:underline",
											children: cAuthor
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium",
											children: cAuthor
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: formatDistanceToNow(new Date(c.created_at), { addSuffix: true })
										}),
										isAccepted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											className: "gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), " Accepted Answer"]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1",
									children: [
										post.isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "ghost",
											className: "h-7 px-2 text-xs gap-1",
											onClick: () => acceptMut.mutate(c.id),
											disabled: acceptMut.isPending,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" }), isAccepted ? "Unaccept" : "Accept"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "ghost",
											className: "h-7 px-2 text-xs gap-1",
											onClick: () => handleReplyTo(cAuthor),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, { className: "h-3 w-3" }), " Reply"]
										}),
										c.isAuthor && !isEditing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "ghost",
											className: "h-7 w-7",
											onClick: () => {
												setEditingCommentId(c.id);
												setEditingCommentText(c.body);
											},
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-3 w-3" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "icon",
											variant: "ghost",
											className: "h-7 w-7 text-muted-foreground hover:text-destructive",
											onClick: () => deleteCommentMut.mutate(c.id),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
										})] })
									]
								})]
							}), isEditing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									rows: 3,
									value: editingCommentText,
									onChange: (e) => setEditingCommentText(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setEditingCommentId(null),
										children: "Cancel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										disabled: !editingCommentText.trim() || editCommentMut.isPending,
										onClick: () => editCommentMut.mutate({
											id: c.id,
											body: editingCommentText
										}),
										children: "Save"
									})]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "prose prose-sm dark:prose-invert max-w-none break-words",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { children: c.body })
							})]
						}, c.id);
					})
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: editOpen,
				onOpenChange: setEditOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Edit post" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: editRoom,
									onValueChange: (v) => setEditRoom(v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: ROOMS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: r,
										children: r
									}, r)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: editTitle,
									onChange: (e) => setEditTitle(e.target.value),
									maxLength: 200
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									rows: 8,
									value: editBody,
									onChange: (e) => setEditBody(e.target.value),
									maxLength: 8e3
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setEditOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => editPostMut.mutate(),
							disabled: editPostMut.isPending || editTitle.trim().length < 3 || editBody.trim().length < 5,
							children: [editPostMut.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Save changes"]
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: deleteOpen,
				onOpenChange: setDeleteOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this post?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "This action permanently removes your post and all its comments." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Cancel" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => deletePostMut.mutate(),
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: deletePostMut.isPending ? "Deleting..." : "Delete"
				})] })] })
			})
		]
	});
}
//#endregion
export { PostPage as component };
