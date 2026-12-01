import { o as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@ai-sdk/react+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-CtX3ithx.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { C as Send, K as LogOut, N as PenLine, Y as LoaderCircle, _ as Sparkles, a as UsersRound, bt as CircleAlert, d as Trash2, ht as CodeXml, l as Trophy, mt as Copy, st as Flame, z as MessageSquare, zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Button } from "./button-BkEeRci-.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as supabase } from "./client-CHhZY1kc.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Markdown } from "../_libs/react-markdown+[...].mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Cyj8fg_M.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns.mjs";
import { t as Route } from "./groups._groupId-73gY2T5h.mjs";
import { n as AvatarFallback, t as Avatar } from "./avatar-CiQwCJNR.mjs";
import { a as deleteGroup, f as sendGroupMessage, l as leaveGroup, n as AlertDescription, o as deleteGroupMessage, p as updateGroup, r as AlertTitle, s as getGroup, t as Alert, u as listGroupMessages } from "./studyGroups.functions-yyKgzUx6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/groups._groupId-BSSYdgQE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GroupDetail() {
	const { groupId } = Route.useParams();
	const qc = useQueryClient();
	const navigate = useNavigate();
	const fetchGroup = useServerFn(getGroup);
	const leaveFn = useServerFn(leaveGroup);
	const updateFn = useServerFn(updateGroup);
	const deleteGrpFn = useServerFn(deleteGroup);
	const fetchMessages = useServerFn(listGroupMessages);
	const sendMsgFn = useServerFn(sendGroupMessage);
	const deleteMsgFn = useServerFn(deleteGroupMessage);
	const [message, setMessage] = (0, import_react.useState)("");
	const [editOpen, setEditOpen] = (0, import_react.useState)(false);
	const [editName, setEditName] = (0, import_react.useState)("");
	const [editGoal, setEditGoal] = (0, import_react.useState)("");
	const [editDesc, setEditDesc] = (0, import_react.useState)("");
	const [deleteOpen, setDeleteOpen] = (0, import_react.useState)(false);
	const { data, isLoading, isError, error } = useQuery({
		queryKey: ["group", groupId],
		queryFn: () => fetchGroup({ data: { id: groupId } })
	});
	const { data: messages, isLoading: loadingMsgs } = useQuery({
		queryKey: ["groupMessages", groupId],
		queryFn: () => fetchMessages({ data: { group_id: groupId } }),
		enabled: !!data
	});
	(0, import_react.useEffect)(() => {
		const ch = supabase.channel(`study-group-${groupId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "community_posts",
			filter: `room=eq.group:${groupId}`
		}, () => {
			qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
		}).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "study_group_members",
			filter: `group_id=eq.${groupId}`
		}, () => {
			qc.invalidateQueries({ queryKey: ["group", groupId] });
		}).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [groupId, qc]);
	const postMsg = useMutation({
		mutationFn: () => sendMsgFn({ data: {
			group_id: groupId,
			content: message
		} }),
		onSuccess: () => {
			setMessage("");
			toast.success("Posted update to group");
			qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const delMsg = useMutation({
		mutationFn: (message_id) => deleteMsgFn({ data: {
			group_id: groupId,
			message_id
		} }),
		onSuccess: () => {
			toast.success("Message removed");
			qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const editGroupMut = useMutation({
		mutationFn: () => updateFn({ data: {
			id: groupId,
			name: editName,
			goal: editGoal,
			description: editDesc
		} }),
		onSuccess: () => {
			toast.success("Group updated");
			setEditOpen(false);
			qc.invalidateQueries({ queryKey: ["group", groupId] });
			qc.invalidateQueries({ queryKey: ["myGroups"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const deleteGroupMut = useMutation({
		mutationFn: () => deleteGrpFn({ data: { id: groupId } }),
		onSuccess: () => {
			toast.success("Study group deleted");
			qc.invalidateQueries({ queryKey: ["myGroups"] });
			navigate({ to: "/groups" });
		},
		onError: (e) => toast.error(e.message)
	});
	const leave = useMutation({
		mutationFn: () => leaveFn({ data: { group_id: groupId } }),
		onSuccess: () => {
			toast.success("Left group");
			qc.invalidateQueries({ queryKey: ["myGroups"] });
			navigate({ to: "/groups" });
		},
		onError: (e) => toast.error(e.message)
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64 w-full" });
	if (isError || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "ghost",
			size: "sm",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/groups",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1.5 h-4 w-4" }), " Back to Study Groups"]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-4 w-4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertTitle, { children: "Unable to open study group" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error instanceof Error ? error.message : "Group not found or you are not a member." })
			]
		})]
	});
	const inviteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/groups?code=${data.group.invite_code}`;
	const sortedMembers = [...data.members].sort((a, b) => b.solvedCount - a.solvedCount || b.streakCount - a.streakCount);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "ghost",
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/groups",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1.5 h-4 w-4" }), " Back"]
					})
				}), data.isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => {
							setEditName(data.group.name);
							setEditGoal(data.group.goal ?? "");
							setEditDesc(data.group.description ?? "");
							setEditOpen(true);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "mr-1.5 h-3.5 w-3.5" }), " Edit group"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						className: "text-destructive hover:text-destructive",
						onClick: () => setDeleteOpen(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "mr-1.5 h-3.5 w-3.5" }), " Delete"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-5 w-5 text-primary" }),
					" ",
					data.group.name
				]
			}), data.group.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: data.group.description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [data.group.goal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border bg-muted/40 p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: "Shared Goal:"
						}),
						" ",
						data.group.goal
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: "font-mono",
							children: data.group.invite_code
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => {
								navigator.clipboard.writeText(data.group.invite_code);
								toast.success("Invite code copied");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "mr-1.5 h-3.5 w-3.5" }), " Copy code"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => {
								navigator.clipboard.writeText(inviteUrl);
								toast.success("Invite link copied");
							},
							children: "Copy invite link"
						}),
						!data.isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ml-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								className: "text-destructive",
								onClick: () => leave.mutate(),
								disabled: leave.isPending,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "mr-1.5 h-3.5 w-3.5" }), " Leave group"]
							})
						})
					]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 md:grid-cols-[1fr_310px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-base",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4 text-primary" }), " Group Discussions & Updates"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4 flex-1 flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								placeholder: "Share a daily progress check-in, DSA solution link, or prep tip (Markdown supported)...",
								value: message,
								onChange: (e) => setMessage(e.target.value),
								rows: 3
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => postMsg.mutate(),
								disabled: !message.trim() || postMsg.isPending,
								children: [postMsg.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "mr-1.5 h-3.5 w-3.5" }), "Post to Group"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3 pt-3 border-t",
							children: loadingMsgs ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }) : !messages?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-8 text-center text-sm text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mx-auto h-6 w-6 text-muted-foreground mb-1" }), "No group posts yet. Drop your first progress update!"]
							}) : messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border p-3.5 space-y-1.5 bg-card",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [m.author_username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/u/$username",
											params: { username: m.author_username },
											className: "font-semibold text-foreground hover:underline",
											children: m.author_name
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: m.author_name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground text-[11px]",
											children: formatDistanceToNow(new Date(m.created_at), { addSuffix: true })
										})]
									}), m.isAuthor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										className: "h-6 w-6 text-muted-foreground hover:text-destructive",
										onClick: () => delMsg.mutate(m.id),
										disabled: delMsg.isPending,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "prose prose-sm dark:prose-invert max-w-none break-words",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Markdown, { children: m.body })
								})]
							}, m.id))
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "h-fit",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "h-4 w-4 text-primary" }),
							" Members & Leaderboard (",
							data.members.length,
							")"
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y",
						children: sortedMembers.map((m, idx) => {
							const name = m.profile?.full_name ?? m.profile?.username ?? "Member";
							const initials = name.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-2.5 py-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "w-4 text-xs font-medium text-muted-foreground",
										children: ["#", idx + 1]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
										className: "h-8 w-8",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-xs",
											children: initials || "ME"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [m.profile?.username ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/u/$username",
												params: { username: m.profile.username },
												className: "truncate text-sm font-medium hover:underline",
												children: name
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate text-sm font-medium",
												children: name
											}), m.role === "owner" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
												variant: "outline",
												className: "text-[10px] px-1 py-0",
												children: "Owner"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-[11px] text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-0.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "h-3 w-3" }),
													" ",
													m.solvedCount,
													" solved"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-0.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "h-3 w-3 text-amber-500" }),
													" ",
													m.streakCount,
													"d"
												]
											})]
										})]
									})
								]
							}, m.user_id);
						})
					}) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: editOpen,
				onOpenChange: setEditOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Edit study group" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "edit-g-name",
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "edit-g-name",
									value: editName,
									onChange: (e) => setEditName(e.target.value),
									maxLength: 80
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "edit-g-goal",
									children: "Shared Goal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "edit-g-goal",
									value: editGoal,
									onChange: (e) => setEditGoal(e.target.value),
									maxLength: 200
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "edit-g-desc",
									children: "Description"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "edit-g-desc",
									rows: 3,
									value: editDesc,
									onChange: (e) => setEditDesc(e.target.value),
									maxLength: 500
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setEditOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => editGroupMut.mutate(),
						disabled: editGroupMut.isPending || editName.trim().length < 2,
						children: [editGroupMut.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }), "Save changes"]
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: deleteOpen,
				onOpenChange: setDeleteOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete study group?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "This permanently removes the group and membership for all members." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Cancel" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => deleteGroupMut.mutate(),
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: deleteGroupMut.isPending ? "Deleting..." : "Delete group"
				})] })] })
			})
		]
	});
}
//#endregion
export { GroupDetail as component };
