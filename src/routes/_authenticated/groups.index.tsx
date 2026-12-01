import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  Plus,
  UsersRound,
  ArrowRight,
  LogIn,
  Sparkles,
  Copy,
  AlertCircle,
  Loader2,
  Users,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { listMyGroups, createGroup, joinGroupByCode } from "@/lib/studyGroups.functions";

export const Route = createFileRoute("/_authenticated/groups/")({
  validateSearch: (search: Record<string, unknown>): { code?: string } => ({
    code: typeof search.code === "string" && search.code.trim() ? search.code.trim() : undefined,
  }),
  head: () => ({ meta: [{ title: "Study Groups — Placement AI" }] }),
  component: GroupsPage,
});

function GroupsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const searchParams = Route.useSearch();

  const fetchGroups = useServerFn(listMyGroups);
  const createFn = useServerFn(createGroup);
  const joinFn = useServerFn(joinGroupByCode);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["myGroups"],
    queryFn: () => fetchGroups(),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    if (searchParams.code) {
      setCode(searchParams.code);
      setJoinOpen(true);
    }
  }, [searchParams.code]);

  const create = useMutation({
    mutationFn: () => createFn({ data: { name, description, goal } }),
    onSuccess: (created) => {
      toast.success("Study group created!");
      setCreateOpen(false);
      setName("");
      setDescription("");
      setGoal("");
      qc.invalidateQueries({ queryKey: ["myGroups"] });
      if (created?.id) {
        navigate({ to: "/groups/$groupId", params: { groupId: created.id } });
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const join = useMutation({
    mutationFn: () => joinFn({ data: { invite_code: code } }),
    onSuccess: (g) => {
      toast.success(`Joined ${g.name || "study group"}!`);
      setJoinOpen(false);
      setCode("");
      qc.invalidateQueries({ queryKey: ["myGroups"] });
      if (g?.id) {
        navigate({ to: "/groups/$groupId", params: { groupId: g.id } });
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <UsersRound className="h-6 w-6 text-primary" /> Study Groups
          </h1>
          <p className="text-sm text-muted-foreground">
            Prep with friends — shared goals, accountability, leaderboards.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <LogIn className="mr-1.5 h-4 w-4" /> Join with code
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join a study group</DialogTitle>
                <DialogDescription>
                  Paste the 8-character invite code your friend shared.
                </DialogDescription>
              </DialogHeader>
              <Input
                placeholder="e.g. a1b2c3d4"
                value={code}
                onChange={(e) => setCode(e.target.value.trim())}
              />
              <DialogFooter>
                <Button onClick={() => join.mutate()} disabled={join.isPending || code.length < 4}>
                  {join.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                  Join
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1.5 h-4 w-4" /> New group
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a study group</DialogTitle>
                <DialogDescription>You&apos;ll get an invite code to share.</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="g-name">Name</Label>
                  <Input
                    id="g-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="DSA Daily Squad"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="g-goal">Goal</Label>
                  <Input
                    id="g-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="Solve 5 problems/day"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="g-desc">Description</Label>
                  <Textarea
                    id="g-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What's this group about?"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => create.mutate()}
                  disabled={create.isPending || name.trim().length < 2}
                >
                  {create.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unable to load study groups</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : !isError && (data?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
            <div>
              <div className="font-medium">No groups yet</div>
              <div className="text-sm text-muted-foreground">
                Create one for your friends or join with an invite code.
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" /> Create first group
              </Button>
              <Button size="sm" variant="outline" onClick={() => setJoinOpen(true)}>
                <LogIn className="mr-1.5 h-4 w-4" /> Join with code
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {(data ?? []).map((g) => (
            <Card key={g.id} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{g.name}</CardTitle>
                    {g.description && (
                      <CardDescription className="mt-1 line-clamp-2">
                        {g.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Users className="h-3 w-3" /> {g.memberCount}
                    </Badge>
                    {g.role === "owner" && <Badge variant="outline">Owner</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {g.goal && <span className="truncate max-w-[200px]">Goal: {g.goal}</span>}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(g.invite_code);
                      toast.success("Invite code copied");
                    }}
                    className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] hover:bg-muted"
                    title="Copy invite code"
                  >
                    <Copy className="h-2.5 w-2.5" /> {g.invite_code}
                  </button>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link to="/groups/$groupId" params={{ groupId: g.id }}>
                    Open <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
