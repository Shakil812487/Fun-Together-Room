import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Smartphone, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/devices")({
  component: DevicesPage,
});

function DevicesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ device_fingerprint: "", ip_address: "", reason: "", ban_type: "permanent", days: "30" });

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["device_bans"],
    queryFn: async () => {
      const { data } = await supabase.from("device_bans").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const create = async () => {
    if (!form.device_fingerprint && !form.ip_address) return toast.error("Device fingerprint বা IP দরকার");
    const { data: { user } } = await supabase.auth.getUser();
    const expires_at = form.ban_type === "temporary"
      ? new Date(Date.now() + Number(form.days) * 86400000).toISOString() : null;
    const { error } = await supabase.from("device_bans").insert({
      device_fingerprint: form.device_fingerprint || null,
      ip_address: form.ip_address || null,
      reason: form.reason || null,
      ban_type: form.ban_type, expires_at, banned_by: user?.id,
    });
    if (error) return toast.error(error.message);
    toast.success("Device ban যোগ হয়েছে");
    setOpen(false);
    setForm({ device_fingerprint: "", ip_address: "", reason: "", ban_type: "permanent", days: "30" });
    qc.invalidateQueries({ queryKey: ["device_bans"] });
  };

  const toggle = async (id: string, is_active: boolean) => {
    await supabase.from("device_bans").update({ is_active: !is_active }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["device_bans"] });
    toast.success(is_active ? "Unban হয়েছে" : "Ban হয়েছে");
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Device & IP Bans"
        subtitle="অ্যাকাউন্ট নয়, ডিভাইস বা IP ব্লক করুন — একই ডিভাইস থেকে নতুন আইডি খুললেও ব্যান বহাল থাকবে।"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="destructive"><Plus className="h-4 w-4 mr-1" /> Ban Device</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Device / IP Ban</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Device Fingerprint</Label>
                  <Input value={form.device_fingerprint} onChange={(e) => setForm({ ...form, device_fingerprint: e.target.value })} placeholder="device hash" />
                </div>
                <div><Label>IP Address</Label>
                  <Input value={form.ip_address} onChange={(e) => setForm({ ...form, ip_address: e.target.value })} placeholder="192.168.1.1" />
                </div>
                <div><Label>Reason</Label>
                  <Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Type</Label>
                    <Select value={form.ban_type} onValueChange={(v) => setForm({ ...form, ban_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="permanent">Permanent</SelectItem>
                        <SelectItem value="temporary">Temporary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.ban_type === "temporary" && (
                    <div><Label>Days</Label>
                      <Input type="number" value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} />
                    </div>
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
          rows.length === 0 ? <EmptyState icon={Smartphone} title="কোনো ডিভাইস ব্যান নেই" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Device</TableHead><TableHead>IP</TableHead><TableHead>Reason</TableHead>
              <TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{r.device_fingerprint?.slice(0, 16) ?? "—"}</TableCell>
                  <TableCell className="font-mono text-xs">{r.ip_address ?? "—"}</TableCell>
                  <TableCell>{r.reason ?? "—"}</TableCell>
                  <TableCell><Badge variant={r.ban_type === "permanent" ? "destructive" : "secondary"}>{r.ban_type}</Badge></TableCell>
                  <TableCell>{r.is_active ? <Badge variant="destructive">Banned</Badge> : <Badge variant="outline">Lifted</Badge>}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={() => toggle(r.id, r.is_active)}>
                      {r.is_active ? "Unban" : "Re-ban"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
