import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Heart,
  Send,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Share2,
  Sparkles,
  CheckCircle2,
  Building2,
  Briefcase,
  Trash2,
  Edit3,
  Reply,
  Code2,
  Check,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { ROOMS, type CommunityRoom, type InterviewVerdict } from "@/lib/community-meta";
import {
  getPost,
  addComment,
  updateComment,
  deleteComment,
  toggleLike,
  toggleSavePost,
  updatePost,
  deletePost,
  toggleAcceptedComment,
  generateAiPostInsight,
} from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/community/$postId")({
  head: () => ({ meta: [{ title: "Discussion — Placement AI" }] }),
  component: PostPage,
});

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

function PostPage() {
  const { postId } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const commentBoxRef = useRef<HTMLTextAreaElement | null>(null);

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

  const [body, setBody] = useState("");
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Edit post modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editRoom, setEditRoom] = useState<CommunityRoom>("DSA");
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Edit comment inline state
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["post", postId],
    queryFn: () => fetchPost({ data: { id: postId } }),
  });

  useEffect(() => {
    const ch = supabase
      .channel(`post-${postId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments", filter: `post_id=eq.${postId}` },
        () => {
          qc.invalidateQueries({ queryKey: ["post", postId] });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "community_posts", filter: `id=eq.${postId}` },
        () => {
          qc.invalidateQueries({ queryKey: ["post", postId] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [postId, qc]);

  const addMut = useMutation({
    mutationFn: () => add({ data: { post_id: postId, body } }),
    onSuccess: () => {
      setBody("");
      toast.success("Reply added");
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editCommentMut = useMutation({
    mutationFn: (vars: { id: string; body: string }) => editCommentFn({ data: vars }),
    onSuccess: () => {
      setEditingCommentId(null);
      setEditingCommentText("");
      toast.success("Comment updated");
      qc.invalidateQueries({ queryKey: ["post", postId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteCommentMut = useMutation({
    mutationFn: (id: string) => removeCommentFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Comment deleted");
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const likeMut = useMutation({
    mutationFn: () => like({ data: { post_id: postId, liked: !!data?.liked } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const saveMut = useMutation({
    mutationFn: () => savePost({ data: { post_id: postId, saved: !!data?.saved } }),
    onSuccess: () => {
      toast.success(data?.saved ? "Removed from saved" : "Saved to Bookmarks");
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const acceptMut = useMutation({
    mutationFn: (comment_id: string) => acceptFn({ data: { post_id: postId, comment_id } }),
    onSuccess: (res) => {
      toast.success(res.acceptedCommentId ? "Marked as Solved answer!" : "Removed accepted answer");
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editPostMut = useMutation({
    mutationFn: () =>
      editPostFn({
        data: {
          id: postId,
          room: editRoom,
          title: editTitle,
          body: editBody,
          meta: data?.post.meta,
        },
      }),
    onSuccess: () => {
      toast.success("Post updated");
      setEditOpen(false);
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deletePostMut = useMutation({
    mutationFn: () => removePostFn({ data: { id: postId } }),
    onSuccess: () => {
      toast.success("Post deleted");
      qc.invalidateQueries({ queryKey: ["posts"] });
      navigate({ to: "/community" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const aiInsightMut = useMutation({
    mutationFn: () => aiInsightFn({ data: { post_id: postId } }),
    onSuccess: (res) => setAiInsight(res.insight),
    onError: (e: Error) => toast.error(e.message),
  });

  const handleReplyTo = (authorName: string) => {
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

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  if (!data)
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/community">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Community
          </Link>
        </Button>
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            Discussion not found or may have been deleted.
          </CardContent>
        </Card>
      </div>
    );

  const { post, comments } = data;
  const authorName = post.author?.display_name || "Member";
  const acceptedId = post.meta.acceptedCommentId;

  // Sort accepted answer to top of comments if present
  const sortedComments = [...comments].sort((a, b) => {
    if (a.id === acceptedId) return -1;
    if (b.id === acceptedId) return 1;
    return 0;
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link to="/community">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Community
          </Link>
        </Button>
        {post.isAuthor && (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditRoom(
                  ROOMS.includes(post.room as CommunityRoom)
                    ? (post.room as CommunityRoom)
                    : "General",
                );
                setEditTitle(post.title);
                setEditBody(post.content);
                setEditOpen(true);
              }}
            >
              <Edit3 className="mr-1.5 h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        )}
      </div>

      {/* Main Post Card */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(authorName)}
              </div>
              <div>
                <div className="text-sm font-medium">
                  {post.author?.username ? (
                    <Link
                      to="/u/$username"
                      params={{ username: post.author.username }}
                      className="hover:underline"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    authorName
                  )}
                </div>
                <CardDescription className="text-xs">
                  Posted {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                </CardDescription>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {acceptedId && (
                <Badge className="gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                  <CheckCircle2 className="h-3 w-3" /> Solved
                </Badge>
              )}
              {post.meta.postType && <Badge variant="outline">{post.meta.postType}</Badge>}
              <Badge variant="secondary">{post.room}</Badge>
            </div>
          </div>

          <CardTitle className="text-xl leading-snug">{post.title}</CardTitle>

          {(post.meta.company ||
            post.meta.role ||
            post.meta.difficulty ||
            post.meta.verdict ||
            (post.meta.tags && post.meta.tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {post.meta.company && (
                <Badge variant="outline" className="gap-1 font-normal">
                  <Building2 className="h-3 w-3 text-muted-foreground" />
                  {post.meta.company}
                </Badge>
              )}
              {post.meta.role && (
                <Badge variant="outline" className="gap-1 font-normal">
                  <Briefcase className="h-3 w-3 text-muted-foreground" />
                  {post.meta.role}
                </Badge>
              )}
              {post.meta.difficulty && (
                <Badge variant="outline" className="font-normal">
                  {post.meta.difficulty}
                </Badge>
              )}
              {post.meta.verdict && (
                <Badge
                  variant="outline"
                  className={`font-medium ${getVerdictBadgeClass(post.meta.verdict)}`}
                >
                  {post.meta.verdict}
                </Badge>
              )}
              {post.meta.tags?.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="prose prose-sm dark:prose-invert max-w-none break-words">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5"
                onClick={() => likeMut.mutate()}
              >
                <Heart className={`h-4 w-4 ${data.liked ? "fill-primary text-primary" : ""}`} />
                {post.like_count}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5"
                onClick={() => saveMut.mutate()}
              >
                {data.saved ? (
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                {data.saved ? "Saved" : "Save"}
              </Button>
              <Button size="sm" variant="ghost" className="gap-1.5" onClick={copyLink}>
                <Share2 className="h-4 w-4" /> Share
              </Button>
            </div>

            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5"
              onClick={() => aiInsightMut.mutate()}
              disabled={aiInsightMut.isPending}
            >
              {aiInsightMut.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              )}
              {aiInsight ? "Refresh AI Mentor" : "Ask AI Mentor"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI Mentor Insight Panel */}
      {aiInsight && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm text-primary">
                <Sparkles className="h-4 w-4" /> AI Mentor Insights
              </CardTitle>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6"
                onClick={() => setAiInsight(null)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown>{aiInsight}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Discussion ({comments.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              ref={commentBoxRef}
              rows={3}
              placeholder="Write a helpful reply (supports Markdown & code blocks)…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={() =>
                  setBody((prev) => `${prev}${prev ? "\n" : ""}\`\`\`ts\n// code\n\`\`\``)
                }
              >
                <Code2 className="h-3.5 w-3.5" /> Add code snippet
              </Button>
              <Button
                size="sm"
                onClick={() => addMut.mutate()}
                disabled={addMut.isPending || !body.trim()}
              >
                {addMut.isPending ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                )}
                Post reply
              </Button>
            </div>
          </div>

          {!sortedComments.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No replies yet. Be the first to help or share your thoughts!
            </p>
          ) : (
            <div className="space-y-3">
              {sortedComments.map((c) => {
                const cAuthor = c.author?.display_name || "Member";
                const isAccepted = c.id === acceptedId;
                const isEditing = editingCommentId === c.id;

                return (
                  <div
                    key={c.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      isAccepted ? "border-emerald-500/40 bg-emerald-500/5" : "bg-muted/30"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                          {getInitials(cAuthor)}
                        </div>
                        {c.author?.username ? (
                          <Link
                            to="/u/$username"
                            params={{ username: c.author.username }}
                            className="font-medium hover:underline"
                          >
                            {cAuthor}
                          </Link>
                        ) : (
                          <span className="font-medium">{cAuthor}</span>
                        )}
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground">
                          {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                        </span>
                        {isAccepted && (
                          <Badge className="gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                            <CheckCircle2 className="h-3 w-3" /> Accepted Answer
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {post.isAuthor && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs gap-1"
                            onClick={() => acceptMut.mutate(c.id)}
                            disabled={acceptMut.isPending}
                          >
                            <Check className="h-3 w-3" />
                            {isAccepted ? "Unaccept" : "Accept"}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs gap-1"
                          onClick={() => handleReplyTo(cAuthor)}
                        >
                          <Reply className="h-3 w-3" /> Reply
                        </Button>
                        {c.isAuthor && !isEditing && (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => {
                                setEditingCommentId(c.id);
                                setEditingCommentText(c.body);
                              }}
                            >
                              <Edit3 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => deleteCommentMut.mutate(c.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <Textarea
                          rows={3}
                          value={editingCommentText}
                          onChange={(e) => setEditingCommentText(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingCommentId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            disabled={!editingCommentText.trim() || editCommentMut.isPending}
                            onClick={() =>
                              editCommentMut.mutate({ id: c.id, body: editingCommentText })
                            }
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                        <ReactMarkdown>{c.body}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Post Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit post</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Select value={editRoom} onValueChange={(v) => setEditRoom(v as CommunityRoom)}>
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
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={200}
            />
            <Textarea
              rows={8}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              maxLength={8000}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => editPostMut.mutate()}
              disabled={
                editPostMut.isPending || editTitle.trim().length < 3 || editBody.trim().length < 5
              }
            >
              {editPostMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Post Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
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
              onClick={() => deletePostMut.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePostMut.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
