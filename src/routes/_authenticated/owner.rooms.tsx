import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Plus, Home, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/rooms")({
  component: RoomsPage,
});

function RoomsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", country: "", language: "", status: "active", is_featured: false });

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["rooms-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("rooms").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const create = async () => {
    if (!form.name) return toast.error("Name required");
    const { error } = await supabase.from("rooms").insert({
      name: form.name, description: form.description || null,
      country: form.country || null, language: form.language || null,
      status: form.status, is_featured: form.is_featured,
    });
    if (error) return toast.error(error.message);
    toast.success("Room created");
    setOpen(false);
    setForm({ name: "", description: "", country: "", language: "", status: "active", is_featured: false });
    qc.invalidateQueries({ queryKey: ["rooms-admin"] });
  };

  const toggle = async (id: string, field: "is_featured" | "is_live" | "status", value: any) => {
    const patch: any = { [field]: value };
    const { error } = await supabase.from("rooms").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["rooms-admin"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this room?")) return;
    await supabase.from("rooms").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["rooms-admin"] });
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Rooms"
        subtitle="Voice rooms across the platform"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> New Room</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Room</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
                  <div><Label>Language</Label><Input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} /></div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.is_featured} onCheckedChange={(v) => setForm({ ...form, is_featured: v })} />
                  <Label>Featured</Label>
                </div>
              </div>
              <DialogFooter><Button onClick={create}>Create</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6 text-sm text-muted-foreground">Loading…</div> :
          rooms.length === 0 ? <EmptyState icon={Home} title="No rooms yet" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Name</TableHead><TableHead>Country</TableHead><TableHead>Members</TableHead>
              <TableHead>Live</TableHead><TableHead>Featured</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rooms.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>{r.country || "—"}</TableCell>
                  <TableCell>{r.member_count}</TableCell>
                  <TableCell><Switch checked={r.is_live} onCheckedChange={(v) => toggle(r.id, "is_live", v)} /></TableCell>
                  <TableCell><Switch checked={r.is_featured} onCheckedChange={(v) => toggle(r.id, "is_featured", v)} /></TableCell>
                  <TableCell>
                    <Select value={r.status} onValueChange={(v) => toggle(r.id, "status", v)}>
                      <SelectTrigger className="h-7 w-28 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="locked">Locked</SelectItem>
                        <SelectItem value="banned">Banned</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell><Button size="icon" variant="ghost" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
