import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Ban as BanIcon, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/bans")({
  component: BansPage,
});

function BansPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ user_id: "", reason: "", ban_type: "temporary", days: "7" });

  const { data: bans = [], isLoading } = useQuery({
    queryKey: ["bans"],
    queryFn: async () => {
      const { data } = await supabase.from("bans").select("*, profiles!bans_user_id_fkey(email,display_name)").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const create = async () => {
    if (!form.user_id || !form.reason) return toast.error("User ID and reason required");
    const { data: { user } } = await supabase.auth.getUser();
    const expires_at = form.ban_type === "temporary"
      ? new Date(Date.now() + Number(form.days) * 86400000).toISOString()
      : null;
    const { error } = await supabase.from("bans").insert({
      user_id: form.user_id, reason: form.reason, ban_type: form.ban_type,
      expires_at, banned_by: user?.id,
    });
    if (error) return toast.error(error.message);
    toast.success("User banned");
    setOpen(false);
    setForm({ user_id: "", reason: "", ban_type: "temporary", days: "7" });
    qc.invalidateQueries({ queryKey: ["bans"] });
  };

  const lift = async (id: string) => {
    await supabase.from("bans").update({ is_active: false }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["bans"] });
    toast.success("Ban lifted");
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Bans"
        subtitle="Restrict abusive users from the platform"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="destructive"><Plus className="h-4 w-4 mr-1" /> Ban User</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Ban User</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>User ID *</Label><Input value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} placeholder="uuid" /></div>
                <div><Label>Reason *</Label><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Type</Label>
                    <Select value={form.ban_type} onValueChange={(v) => setForm({ ...form, ban_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="temporary">Temporary</SelectItem>
                        <SelectItem value="permanent">Permanent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.ban_type === "temporary" && (
                    <div><Label>Days</Label><Input type="number" value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} /></div>
                  )}
                </div>
              </div>
              <DialogFooter><Button variant="destructive" onClick={create}>Ban</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          bans.length === 0 ? <EmptyState icon={BanIcon} title="No bans" hint="All users are in good standing." /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>User</TableHead><TableHead>Reason</TableHead><TableHead>Type</TableHead>
              <TableHead>Expires</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {bans.map((b: any) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono text-xs">{b.profiles?.email || b.user_id.slice(0, 8)}</TableCell>
                  <TableCell>{b.reason}</TableCell>
                  <TableCell><Badge variant={b.ban_type === "permanent" ? "destructive" : "secondary"}>{b.ban_type}</Badge></TableCell>
                  <TableCell className="text-xs">{b.expires_at ? new Date(b.expires_at).toLocaleDateString() : "—"}</TableCell>
                  <TableCell>{b.is_active ? <Badge variant="destructive">Active</Badge> : <Badge variant="outline">Lifted</Badge>}</TableCell>
                  <TableCell>{b.is_active && <Button size="sm" variant="outline" onClick={() => lift(b.id)}>Lift</Button>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
