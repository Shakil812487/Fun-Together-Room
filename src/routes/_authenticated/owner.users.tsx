import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Plus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/owner/users")({
  component: UsersPage,
});

const ALL_ROLES = [
  "owner", "owner_assistant", "global_team", "security_team", "country_manager",
  "super_admin", "bd_admin", "coin_reseller", "agency", "host", "cs_lead", "cs_agent", "user",
] as const;

const ROLE_COLORS: Record<string, string> = {
  owner: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  owner_assistant: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  super_admin: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  bd_admin: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  global_team: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  security_team: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  country_manager: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  coin_reseller: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30",
  agency: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
  host: "bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30",
  cs_lead: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  cs_agent: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  user: "bg-muted text-muted-foreground border-border",
};

type Profile = { id: string; email: string | null; display_name: string | null; avatar_url: string | null };
type RoleRow = { id: string; user_id: string; role: string; scope_country: string | null };

function UsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [assignFor, setAssignFor] = useState<Profile | null>(null);
  const [newRole, setNewRole] = useState<string>("user");
  const [scope, setScope] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["users-with-roles"],
    queryFn: async () => {
      const [profilesRes, rolesRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("user_roles").select("*"),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (rolesRes.error) throw rolesRes.error;
      const rolesByUser: Record<string, RoleRow[]> = {};
      (rolesRes.data as RoleRow[]).forEach((r) => {
        (rolesByUser[r.user_id] = rolesByUser[r.user_id] || []).push(r);
      });
      return { profiles: profilesRes.data as Profile[], rolesByUser };
    },
  });

  const filtered = useMemo(() => {
    const list = data?.profiles ?? [];
    const q = search.toLowerCase().trim();
    if (!q) return list;
    return list.filter(
      (p) => p.email?.toLowerCase().includes(q) || p.display_name?.toLowerCase().includes(q),
    );
  }, [data, search]);

  const assignRole = useMutation({
    mutationFn: async (payload: { user_id: string; role: string; scope_country: string | null }) => {
      const { error } = await supabase.from("user_roles").insert({
        user_id: payload.user_id,
        role: payload.role as any,
        scope_country: payload.scope_country || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role assigned");
      qc.invalidateQueries({ queryKey: ["users-with-roles"] });
      qc.invalidateQueries({ queryKey: ["owner-overview"] });
      setAssignFor(null);
      setScope("");
    },
    onError: (e: any) => toast.error(e.message || "Failed to assign"),
  });

  const removeRole = useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase.from("user_roles").delete().eq("id", roleId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role removed");
      qc.invalidateQueries({ queryKey: ["users-with-roles"] });
      qc.invalidateQueries({ queryKey: ["owner-overview"] });
    },
    onError: (e: any) => toast.error(e.message || "Failed to remove"),
  });

  return (
    <div className="space-y-4 max-w-6xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Users & Roles</h1>
          <p className="text-sm text-muted-foreground mt-1">
            সকল ইউজার ও তাদের role দেখুন, assign করুন বা remove করুন
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="নাম বা ইমেইল সার্চ…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex items-center justify-center text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /> লোড হচ্ছে…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            কোনো ইউজার পাওয়া যায়নি
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((p) => {
              const roles = data!.rolesByUser[p.id] ?? [];
              return (
                <div key={p.id} className="p-4 flex items-center gap-3 flex-wrap">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={p.avatar_url ?? undefined} />
                    <AvatarFallback>{(p.display_name || p.email || "?")[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">
                      {p.display_name || "—"}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{p.email}</div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {roles.length === 0 && (
                      <Badge variant="outline" className="text-muted-foreground">no role</Badge>
                    )}
                    {roles.map((r) => (
                      <Badge
                        key={r.id}
                        variant="outline"
                        className={`${ROLE_COLORS[r.role] || ""} pr-1`}
                      >
                        {r.role}{r.scope_country ? `·${r.scope_country}` : ""}
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${r.role}?`)) removeRole.mutate(r.id);
                          }}
                          className="ml-1 hover:bg-black/10 rounded p-0.5"
                          disabled={removeRole.isPending}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setAssignFor(p);
                        setNewRole("user");
                        setScope("");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Assign
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Dialog open={!!assignFor} onOpenChange={(o) => !o && setAssignFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign role</DialogTitle>
            <DialogDescription>
              {assignFor?.display_name || assignFor?.email} কে নতুন role দিন
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Role</label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(newRole === "country_manager" || newRole === "agency") && (
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Scope {newRole === "country_manager" ? "(country code, e.g. BD)" : "(agency id, optional)"}
                </label>
                <Input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="BD" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignFor(null)}>Cancel</Button>
            <Button
              disabled={assignRole.isPending}
              onClick={() =>
                assignFor && assignRole.mutate({
                  user_id: assignFor.id,
                  role: newRole,
                  scope_country: newRole === "country_manager" ? scope.toUpperCase() : null,
                })
              }
            >
              {assignRole.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
