import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Copy,
  LogOut,
  UsersRound,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Edit3,
  Trophy,
  Flame,
  Code2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  getGroup,
  leaveGroup,
  updateGroup,
  deleteGroup,
  listGroupMessages,
  sendGroupMessage,
  deleteGroupMessage,
} from "@/lib/studyGroups.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/groups/$groupId")({
  head: () => ({ meta: [{ title: "Study Group — Placement AI" }] }),
  component: GroupDetail,
});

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

  const [message, setMessage] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editGoal, setEditGoal] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => fetchGroup({ data: { id: groupId } }),
  });

  const { data: messages, isLoading: loadingMsgs } = useQuery({
    queryKey: ["groupMessages", groupId],
    queryFn: () => fetchMessages({ data: { group_id: groupId } }),
    enabled: !!data,
  });

  // Realtime listener for group messages and membership changes
  useEffect(() => {
    const ch = supabase
      .channel(`study-group-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "community_posts",
          filter: `room=eq.group:${groupId}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "study_group_members",
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: ["group", groupId] });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ch);
    };
  }, [groupId, qc]);

  const postMsg = useMutation({
    mutationFn: () => sendMsgFn({ data: { group_id: groupId, content: message } }),
    onSuccess: () => {
      setMessage("");
      toast.success("Posted update to group");
      qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMsg = useMutation({
    mutationFn: (message_id: string) => deleteMsgFn({ data: { group_id: groupId, message_id } }),
    onSuccess: () => {
      toast.success("Message removed");
      qc.invalidateQueries({ queryKey: ["groupMessages", groupId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editGroupMut = useMutation({
    mutationFn: () =>
      updateFn({
        data: { id: groupId, name: editName, goal: editGoal, description: editDesc },
      }),
    onSuccess: () => {
      toast.success("Group updated");
      setEditOpen(false);
      qc.invalidateQueries({ queryKey: ["group", groupId] });
      qc.invalidateQueries({ queryKey: ["myGroups"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteGroupMut = useMutation({
    mutationFn: () => deleteGrpFn({ data: { id: groupId } }),
    onSuccess: () => {
      toast.success("Study group deleted");
      qc.invalidateQueries({ queryKey: ["myGroups"] });
      navigate({ to: "/groups" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const leave = useMutation({
    mutationFn: () => leaveFn({ data: { group_id: groupId } }),
    onSuccess: () => {
      toast.success("Left group");
      qc.invalidateQueries({ queryKey: ["myGroups"] });
      navigate({ to: "/groups" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/groups">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to Study Groups
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unable to open study group</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "Group not found or you are not a member."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const inviteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/groups?code=${data.group.invite_code}`;

  const sortedMembers = [...data.members].sort(
    (a, b) => b.solvedCount - a.solvedCount || b.streakCount - a.streakCount,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link to="/groups">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
          </Link>
        </Button>
        {data.isOwner && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditName(data.group.name);
                setEditGoal(data.group.goal ?? "");
                setEditDesc(data.group.description ?? "");
                setEditOpen(true);
              }}
            >
              <Edit3 className="mr-1.5 h-3.5 w-3.5" /> Edit group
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UsersRound className="h-5 w-5 text-primary" /> {data.group.name}
          </CardTitle>
          {data.group.description && <CardDescription>{data.group.description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">
          {data.group.goal && (
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              <span className="font-medium">Shared Goal:</span> {data.group.goal}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono">
              {data.group.invite_code}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(data.group.invite_code);
                toast.success("Invite code copied");
              }}
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy code
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(inviteUrl);
                toast.success("Invite link copied");
              }}
            >
              Copy invite link
            </Button>
            {!data.isOwner && (
              <div className="ml-auto">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => leave.mutate()}
                  disabled={leave.isPending}
                >
                  <LogOut className="mr-1.5 h-3.5 w-3.5" /> Leave group
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-[1fr_310px]">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-primary" /> Group Discussions & Updates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 flex flex-col">
            <div className="space-y-3">
              <Textarea
                placeholder="Share a daily progress check-in, DSA solution link, or prep tip (Markdown supported)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
              <Button
                size="sm"
                onClick={() => postMsg.mutate()}
                disabled={!message.trim() || postMsg.isPending}
              >
                {postMsg.isPending ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                )}
                Post to Group
              </Button>
            </div>

            <div className="space-y-3 pt-3 border-t">
              {loadingMsgs ? (
                <Skeleton className="h-24 w-full" />
              ) : !messages?.length ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  <Sparkles className="mx-auto h-6 w-6 text-muted-foreground mb-1" />
                  No group posts yet. Drop your first progress update!
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-lg border p-3.5 space-y-1.5 bg-card">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        {m.author_username ? (
                          <Link
                            to="/u/$username"
                            params={{ username: m.author_username }}
                            className="font-semibold text-foreground hover:underline"
                          >
                            {m.author_name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-foreground">{m.author_name}</span>
                        )}
                        <span className="text-muted-foreground text-[11px]">
                          {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      {m.isAuthor && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => delMsg.mutate(m.id)}
                          disabled={delMsg.isPending}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                      <ReactMarkdown>{m.body}</ReactMarkdown>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="h-4 w-4 text-primary" /> Members & Leaderboard (
              {data.members.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {sortedMembers.map((m, idx) => {
                const name = m.profile?.full_name ?? m.profile?.username ?? "Member";
                const initials = name
                  .split(" ")
                  .map((s) => s[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <li key={m.user_id} className="flex items-center gap-2.5 py-2.5">
                    <span className="w-4 text-xs font-medium text-muted-foreground">
                      #{idx + 1}
                    </span>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{initials || "ME"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {m.profile?.username ? (
                          <Link
                            to="/u/$username"
                            params={{ username: m.profile.username }}
                            className="truncate text-sm font-medium hover:underline"
                          >
                            {name}
                          </Link>
                        ) : (
                          <span className="truncate text-sm font-medium">{name}</span>
                        )}
                        {m.role === "owner" && (
                          <Badge variant="outline" className="text-[10px] px-1 py-0">
                            Owner
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-0.5">
                          <Code2 className="h-3 w-3" /> {m.solvedCount} solved
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Flame className="h-3 w-3 text-amber-500" /> {m.streakCount}d
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Edit Group Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit study group</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-g-name">Name</Label>
              <Input
                id="edit-g-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={80}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-g-goal">Shared Goal</Label>
              <Input
                id="edit-g-goal"
                value={editGoal}
                onChange={(e) => setEditGoal(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-g-desc">Description</Label>
              <Textarea
                id="edit-g-desc"
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                maxLength={500}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => editGroupMut.mutate()}
              disabled={editGroupMut.isPending || editName.trim().length < 2}
            >
              {editGroupMut.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Group Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete study group?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the group and membership for all members.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteGroupMut.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteGroupMut.isPending ? "Deleting..." : "Delete group"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
