import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Plus,
  Heart,
  MessageCircle,
  Search,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  CheckCircle2,
  Building2,
  Briefcase,
  Tag,
  Share2,
  Trash2,
  Edit3,
  Code2,
  Flame,
  Trophy,
  HelpCircle,
  X,
  ArrowUpDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
  ROOMS,
  POST_TYPES,
  DIFFICULTIES,
  VERDICTS,
  SUGGESTED_TAGS,
  POST_TEMPLATES,
  type CommunityRoom,
  type PostType,
  type DifficultyLevel,
  type InterviewVerdict,
  type CommunityPostMeta,
} from "@/lib/community-meta";
import {
  listPosts,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  toggleSavePost,
  type CommunityPostItem,
} from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/community/")({
  head: () => ({ meta: [{ title: "Community — Placement AI" }] }),
  component: CommunityPage,
});

type SortOption = "latest" | "top" | "discussed" | "unanswered";
type FilterOption = "all" | "saved" | "mine";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "ME";
}

function getVerdictBadgeClass(verdict: InterviewVerdict): string {
  switch (verdict) {
    case "Selected":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case "Waitlisted":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    case "In Process":
      return "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30";
    case "Rejected":
      return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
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

  const [room, setRoom] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("latest");
  const [filter, setFilter] = useState<FilterOption>("all");
  const [selectedTag, setSelectedTag] = useState<string>("");

  // Composer dialog state (handles both Create and Edit)
  const [open, setOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [composerTab, setComposerTab] = useState<"write" | "preview">("write");
  const [newRoom, setNewRoom] = useState<CommunityRoom>("DSA");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [postType, setPostType] = useState<PostType>("Discussion");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "none">("none");
  const [verdict, setVerdict] = useState<InterviewVerdict | "none">("none");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Delete confirmation state
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["posts", room, search, sort, filter, selectedTag],
    queryFn: () =>
      fetchPosts({
        data: {
          room: room === "All" ? undefined : room,
          search: search.trim() || undefined,
          sort,
          filter,
          tag: selectedTag || undefined,
        },
      }),
  });

  // Realtime subscription across posts & comments
  useEffect(() => {
    const ch = supabase
      .channel("community-posts-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "community_posts" }, () => {
        qc.invalidateQueries({ queryKey: ["posts"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => {
        qc.invalidateQueries({ queryKey: ["posts"] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);

  const resetComposer = (targetRoom?: CommunityRoom) => {
    setEditingPostId(null);
    setComposerTab("write");
    setNewRoom(targetRoom ?? (room !== "All" ? (room as CommunityRoom) : "DSA"));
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

  const openCreateModal = (templateId?: string) => {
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

  const openEditModal = (post: CommunityPostItem) => {
    setEditingPostId(post.id);
    setComposerTab("write");
    setNewRoom(
      ROOMS.includes(post.room as CommunityRoom) ? (post.room as CommunityRoom) : "General",
    );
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

  const buildMetaPayload = (): CommunityPostMeta => ({
    postType,
    company: company.trim() || undefined,
    role: role.trim() || undefined,
    difficulty: difficulty === "none" ? undefined : difficulty,
    verdict: verdict === "none" ? undefined : verdict,
    tags: tags.length ? tags : undefined,
  });

  const savePostMut = useMutation({
    mutationFn: () => {
      const meta = buildMetaPayload();
      if (editingPostId) {
        return edit({ data: { id: editingPostId, room: newRoom, title, body, meta } });
      }
      return create({ data: { room: newRoom, title, body, meta } });
    },
    onSuccess: () => {
      toast.success(editingPostId ? "Post updated!" : "Posted to Community!");
      setOpen(false);
      resetComposer();
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      toast.success("Post deleted");
      setDeleteTargetId(null);
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const likeMut = useMutation({
    mutationFn: (args: { post_id: string; liked: boolean }) => like({ data: args }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });

  const saveMut = useMutation({
    mutationFn: (args: { post_id: string; saved: boolean }) => savePost({ data: args }),
    onSuccess: (_, vars) => {
      toast.success(vars.saved ? "Removed from saved" : "Saved to Bookmarks");
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/^#/, "");
    if (!clean || tags.length >= 6) return;
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags([...tags, clean]);
    }
    setTagInput("");
  };

  const insertCodeSnippet = () => {
    setBody((prev) => `${prev}${prev ? "\n\n" : ""}\`\`\`ts\n// Paste your code here\n\n\`\`\``);
    setComposerTab("write");
  };

  const copyPostLink = async (postId: string) => {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Community</h1>
          <p className="text-sm text-muted-foreground">
            Discuss DSA, share placement experiences, get AI & peer feedback, and learn together.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-3 rounded-lg border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <span>
              <strong className="text-foreground">{data?.totalPosts ?? 0}</strong> posts
            </span>
            <span className="h-3 w-px bg-border" />
            <span>
              <strong className="text-foreground">{data?.totalInteractions ?? 0}</strong>{" "}
              interactions
            </span>
          </div>
          <Button onClick={() => openCreateModal()}>
            <Plus className="mr-2 h-4 w-4" /> New post
          </Button>
        </div>
      </div>

      {/* Room Navigation Tabs */}
      <Tabs value={room} onValueChange={setRoom}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="All" className="gap-1.5">
            All
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
              {roomCounts["All"] ?? 0}
            </Badge>
          </TabsTrigger>
          {ROOMS.map((r) => (
            <TabsTrigger key={r} value={r} className="gap-1.5">
              {r}
              {(roomCounts[r] ?? 0) > 0 && (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  {roomCounts[r]}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Main 2-column Layout */}
      <div className="grid gap-6 lg:grid-cols-[1fr_290px] lg:items-start">
        {/* Left: Search, Filters & Feed */}
        <div className="space-y-4">
          {/* Search + Filter + Sort Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search posts, companies, roles, or tags…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={filter} onValueChange={(v) => setFilter(v as FilterOption)}>
                <SelectTrigger className="w-[125px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All posts</SelectItem>
                  <SelectItem value="saved">Saved</SelectItem>
                  <SelectItem value="mine">My posts</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                <SelectTrigger className="w-[155px]">
                  <ArrowUpDown className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">Latest first</SelectItem>
                  <SelectItem value="top">Most liked</SelectItem>
                  <SelectItem value="discussed">Most discussed</SelectItem>
                  <SelectItem value="unanswered">Needs answer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Tag Filter Pill */}
          {selectedTag && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Filtered by tag:</span>
              <Badge variant="secondary" className="gap-1 pr-1">
                #{selectedTag}
                <button
                  type="button"
                  onClick={() => setSelectedTag("")}
                  className="ml-1 rounded-full p-0.5 hover:bg-muted"
                  aria-label="Clear tag filter"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            </div>
          )}

          {/* Post Feed */}
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-36 w-full rounded-xl" />
              ))}
            </div>
          ) : !posts.length ? (
            <Card className="border-dashed">
              <CardContent className="p-10 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-medium">
                    {search || selectedTag || filter !== "all" || sort === "unanswered"
                      ? "No matching discussions found"
                      : `Be the first to start a conversation in ${room}`}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    {search || selectedTag
                      ? "Try clearing your search or tag filters, or launch a new thread below."
                      : "Kick things off with a quick template — ask a DSA question, share your placement interview rounds, or request a resume critique."}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {POST_TEMPLATES.map((tpl) => (
                    <Button
                      key={tpl.id}
                      variant="outline"
                      size="sm"
                      onClick={() => openCreateModal(tpl.id)}
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" /> {tpl.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {posts.map((p) => {
                const authorName = p.author?.display_name || "Member";
                return (
                  <Card key={p.id} className="transition hover:shadow-md">
                    <CardHeader className="pb-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(authorName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {p.author?.username ? (
                                <Link
                                  to="/u/$username"
                                  params={{ username: p.author.username }}
                                  className="font-medium text-foreground hover:underline"
                                >
                                  {authorName}
                                </Link>
                              ) : (
                                <span className="font-medium text-foreground">{authorName}</span>
                              )}
                              <span className="text-muted-foreground">·</span>
                              <span className="text-muted-foreground">
                                {formatDistanceToNow(new Date(p.created_at), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                          {p.meta.acceptedCommentId && (
                            <Badge className="gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                              <CheckCircle2 className="h-3 w-3" /> Solved
                            </Badge>
                          )}
                          {p.meta.postType && (
                            <Badge variant="outline" className="text-[10px]">
                              {p.meta.postType}
                            </Badge>
                          )}
                          <Badge variant="secondary" className="text-[10px]">
                            {p.room}
                          </Badge>
                        </div>
                      </div>

                      <CardTitle className="text-base pt-1.5 leading-snug">
                        <Link
                          to="/community/$postId"
                          params={{ postId: p.id }}
                          className="hover:underline hover:text-primary transition-colors"
                        >
                          {p.title}
                        </Link>
                      </CardTitle>

                      {/* Metadata chips (Company, Role, Difficulty, Verdict) */}
                      {(p.meta.company ||
                        p.meta.role ||
                        p.meta.difficulty ||
                        p.meta.verdict ||
                        (p.meta.tags && p.meta.tags.length > 0)) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {p.meta.company && (
                            <Badge
                              variant="outline"
                              className="gap-1 text-[11px] font-normal cursor-pointer hover:bg-muted"
                              onClick={() => setSelectedTag(p.meta.company ?? "")}
                            >
                              <Building2 className="h-3 w-3 text-muted-foreground" />
                              {p.meta.company}
                            </Badge>
                          )}
                          {p.meta.role && (
                            <Badge variant="outline" className="gap-1 text-[11px] font-normal">
                              <Briefcase className="h-3 w-3 text-muted-foreground" />
                              {p.meta.role}
                            </Badge>
                          )}
                          {p.meta.difficulty && (
                            <Badge variant="outline" className="text-[11px] font-normal">
                              {p.meta.difficulty}
                            </Badge>
                          )}
                          {p.meta.verdict && (
                            <Badge
                              variant="outline"
                              className={`text-[11px] font-medium ${getVerdictBadgeClass(p.meta.verdict)}`}
                            >
                              {p.meta.verdict}
                            </Badge>
                          )}
                          {p.meta.tags?.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setSelectedTag(t)}
                              className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                            >
                              #{t}
                            </button>
                          ))}
                        </div>
                      )}
                    </CardHeader>

                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-line">
                        {p.content.replace(/[#*`>]/g, "")}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t">
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 gap-1.5 px-2.5"
                            onClick={() => likeMut.mutate({ post_id: p.id, liked: p.liked })}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${p.liked ? "fill-primary text-primary" : ""}`}
                            />
                            <span>{p.like_count}</span>
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 gap-1.5 px-2.5" asChild>
                            <Link to="/community/$postId" params={{ postId: p.id }}>
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>{p.comment_count}</span>
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2.5"
                            onClick={() => saveMut.mutate({ post_id: p.id, saved: p.saved })}
                            title={p.saved ? "Unsave post" : "Save post"}
                          >
                            {p.saved ? (
                              <BookmarkCheck className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2.5"
                            onClick={() => copyPostLink(p.id)}
                            title="Copy link"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-1">
                          {p.isAuthor && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-2 text-muted-foreground hover:text-foreground"
                                onClick={() => openEditModal(p)}
                                title="Edit post"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-2 text-muted-foreground hover:text-destructive"
                                onClick={() => setDeleteTargetId(p.id)}
                                title="Delete post"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant="ghost" className="h-8 text-xs" asChild>
                            <Link to="/community/$postId" params={{ postId: p.id }}>
                              Open thread →
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-4">
          {/* Quick Templates */}
          <Card>
            <CardHeader className="pb-2.5">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-primary" /> Quick Post Templates
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1.5">
              {POST_TEMPLATES.map((tpl) => (
                <Button
                  key={tpl.id}
                  variant="outline"
                  size="sm"
                  className="justify-start text-xs h-8"
                  onClick={() => openCreateModal(tpl.id)}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  {tpl.label}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Trending Tags & Companies */}
          <Card>
            <CardHeader className="pb-2.5">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Flame className="h-4 w-4 text-amber-500" /> Trending Topics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trendingTags.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {trendingTags.map(({ tag, count }) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(selectedTag === tag ? "" : tag)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors ${
                        selectedTag === tag
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/50 hover:bg-muted text-foreground"
                      }`}
                    >
                      <span>#{tag}</span>
                      <span className="opacity-70 text-[10px]">({count})</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Tags & company names from posts will appear here as discussions grow.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Top Contributors */}
          <Card>
            <CardHeader className="pb-2.5">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Trophy className="h-4 w-4 text-primary" /> Active Contributors
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {topContributors.length ? (
                topContributors.map((c, idx) => (
                  <div key={c.author.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-4 text-muted-foreground font-medium">#{idx + 1}</span>
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                        {getInitials(c.author.display_name)}
                      </div>
                      {c.author.username ? (
                        <Link
                          to="/u/$username"
                          params={{ username: c.author.username }}
                          className="truncate font-medium hover:underline"
                        >
                          {c.author.display_name}
                        </Link>
                      ) : (
                        <span className="truncate font-medium">{c.author.display_name}</span>
                      )}
                    </div>
                    <span className="text-muted-foreground shrink-0">
                      {c.posts}p · {c.likes}♥
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">
                  Post questions or help peers to appear on the community board.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Guidelines */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <HelpCircle className="h-4 w-4 text-muted-foreground" /> Community Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-xs text-muted-foreground">
              <p>• Use Markdown code blocks for DSA snippets.</p>
              <p>• Tag company & role when sharing interview rounds.</p>
              <p>• Open any thread to trigger AI Mentor insights.</p>
              <p>• Mark helpful peer replies as Solved ✓.</p>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Create / Edit Post Modal */}
      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          setOpen(isOpen);
          if (!isOpen) resetComposer();
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPostId ? "Edit post" : "Create community post"}</DialogTitle>
            <DialogDescription>
              Supports Markdown formatting, fenced code blocks, and optional placement tags.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Template selector when creating */}
            {!editingPostId && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground mr-1">Templates:</span>
                {POST_TEMPLATES.map((tpl) => (
                  <Button
                    key={tpl.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => {
                      setNewRoom(tpl.room);
                      setPostType(tpl.postType);
                      setBody(tpl.body);
                      setTags(tpl.defaultTags);
                    }}
                  >
                    {tpl.label}
                  </Button>
                ))}
              </div>
            )}

            {/* Room & Type */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Room</label>
                <Select value={newRoom} onValueChange={(v) => setNewRoom(v as CommunityRoom)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOMS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Post Type</label>
                <Select value={postType} onValueChange={(v) => setPostType(v as PostType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POST_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Title */}
            <Input
              placeholder="Clear, specific title (e.g., Amazon SDE-1 OA + 2 Technical Rounds)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />

            {/* Optional Context Metadata */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Input
                placeholder="Company (opt.)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                maxLength={60}
              />
              <Input
                placeholder="Role (opt.)"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={80}
              />
              <Select
                value={difficulty}
                onValueChange={(v) => setDifficulty(v as DifficultyLevel | "none")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Difficulty (opt.)</SelectItem>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={verdict}
                onValueChange={(v) => setVerdict(v as InterviewVerdict | "none")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Verdict" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Verdict (opt.)</SelectItem>
                  {VERDICTS.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Markdown Body Editor with Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Tabs
                  value={composerTab}
                  onValueChange={(v) => setComposerTab(v as "write" | "preview")}
                >
                  <TabsList className="h-8">
                    <TabsTrigger value="write" className="text-xs h-6">
                      Write
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="text-xs h-6">
                      Preview
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={insertCodeSnippet}
                >
                  <Code2 className="h-3.5 w-3.5" /> Insert code
                </Button>
              </div>

              {composerTab === "write" ? (
                <Textarea
                  rows={8}
                  placeholder="Write your post in Markdown… Share context, code, or questions."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={8000}
                />
              ) : (
                <div className="min-h-[190px] max-h-[300px] overflow-y-auto rounded-md border bg-muted/30 p-3 prose prose-sm dark:prose-invert max-w-none">
                  {body.trim() ? (
                    <ReactMarkdown>{body}</ReactMarkdown>
                  ) : (
                    <p className="text-muted-foreground italic">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>

            {/* Tags Picker */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Add tags (press Enter, max 6)…"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag(tagInput);
                    }
                  }}
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => addTag(tagInput)}
                  disabled={!tagInput.trim() || tags.length >= 6}
                >
                  Add
                </Button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <Badge key={t} variant="secondary" className="gap-1 pr-1 text-xs">
                      #{t}
                      <button
                        type="button"
                        onClick={() => setTags(tags.filter((x) => x !== t))}
                        className="rounded-full p-0.5 hover:bg-muted"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1">
                {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addTag(t)}
                    className="rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    + {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => savePostMut.mutate()}
              disabled={savePostMut.isPending || title.trim().length < 3 || body.trim().length < 5}
            >
              {savePostMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingPostId ? "Save changes" : "Publish post"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Post Confirmation */}
      <AlertDialog
        open={!!deleteTargetId}
        onOpenChange={(isOpen) => !isOpen && setDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This action permanently removes your post and all its comments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTargetId && deleteMut.mutate(deleteTargetId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMut.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
