import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { EyeOff, Plus, Copy } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/hidden-ids")({
  component: HiddenIdsPage,
});

function genHideId() {
  return "HID-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function HiddenIdsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ user_id: "", hide_id: genHideId(), alias_name: "", notes: "" });

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["hidden_identities"],
    queryFn: async () => {
      const { data } = await supabase.from("hidden_identities").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const create = async () => {
    if (!form.user_id || !form.hide_id) return toast.error("User ID ও Hide ID লাগবে");
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("hidden_identities").insert({
      user_id: form.user_id, hide_id: form.hide_id,
      alias_name: form.alias_name || null, notes: form.notes || null,
      created_by: user?.id,
    });
    if (error) return toast.error(error.message);
    toast.success("Hidden ID তৈরি হয়েছে");
    setOpen(false);
    setForm({ user_id: "", hide_id: genHideId(), alias_name: "", notes: "" });
    qc.invalidateQueries({ queryKey: ["hidden_identities"] });
  };

  const toggle = async (id: string, is_active: boolean) => {
    await supabase.from("hidden_identities").update({ is_active: !is_active }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["hidden_identities"] });
  };

  const remove = async (id: string) => {
    await supabase.from("hidden_identities").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["hidden_identities"] });
    toast.success("মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Hidden IDs"
        subtitle="অফিসিয়ালদের জন্য গোপন আইডি / এলিয়াস। আসল পরিচয় ইউজারদের থেকে লুকানো থাকবে।"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Hidden ID</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>নতুন Hidden ID তৈরি করুন</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>User ID (auth uuid) *</Label>
                  <Input value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} placeholder="uuid" />
                </div>
                <div><Label>Hide ID *</Label>
                  <div className="flex gap-2">
                    <Input value={form.hide_id} onChange={(e) => setForm({ ...form, hide_id: e.target.value })} />
                    <Button type="button" variant="outline" onClick={() => setForm({ ...form, hide_id: genHideId() })}>Generate</Button>
                  </div>
                </div>
                <div><Label>Alias Name</Label>
                  <Input value={form.alias_name} onChange={(e) => setForm({ ...form, alias_name: e.target.value })} placeholder="যেমন: Ghost Admin" />
                </div>
                <div><Label>Notes</Label>
                  <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <DialogFooter><Button onClick={create}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          rows.length === 0 ? <EmptyState icon={EyeOff} title="কোনো Hidden ID নেই" hint="অফিসিয়ালদের জন্য গোপন পরিচয় তৈরি করুন।" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Hide ID</TableHead><TableHead>Alias</TableHead><TableHead>User</TableHead>
              <TableHead>Active</TableHead><TableHead>Created</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono font-bold">
                    {r.hide_id}
                    <Button size="icon" variant="ghost" className="h-6 w-6 ml-1"
                      onClick={() => { navigator.clipboard.writeText(r.hide_id); toast.success("কপি হয়েছে"); }}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </TableCell>
                  <TableCell>{r.alias_name || "—"}</TableCell>
                  <TableCell className="font-mono text-xs">{r.user_id.slice(0, 8)}</TableCell>
                  <TableCell>
                    <Switch checked={r.is_active} onCheckedChange={() => toggle(r.id, r.is_active)} />
                  </TableCell>
                  <TableCell className="text-xs">{new Date(r.created_at).toLocaleDateString()}</TableCell>
                  <TableCell><Button size="sm" variant="ghost" onClick={() => remove(r.id)}>Delete</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
      <Card className="p-4 bg-muted/30">
        <div className="flex items-start gap-3">
          <EyeOff className="h-5 w-5 text-primary mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold mb-1">কীভাবে কাজ করে?</div>
            <ul className="text-muted-foreground space-y-1 list-disc pl-5">
              <li>Hide ID একটি গোপন কোড — যেমন <Badge variant="outline">HID-AB12CD</Badge> — যা শুধু আপনি ও সংশ্লিষ্ট অফিসিয়াল জানবেন।</li>
              <li>Alias Name সেট করলে ইউজাররা সেই নামে দেখবে, আসল নাম নয়।</li>
              <li>Active বন্ধ করলে আবার আসল পরিচয় ফিরে আসবে।</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
