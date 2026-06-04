import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Plus, Gift, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/gifts")({
  component: GiftsPage,
});

function GiftsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", emoji: "", cost_coins: "10", category: "general" });

  const { data: gifts = [], isLoading } = useQuery({
    queryKey: ["gifts"],
    queryFn: async () => (await supabase.from("gifts").select("*").order("cost_coins")).data ?? [],
  });

  const create = async () => {
    if (!form.name) return toast.error("Name required");
    const { error } = await supabase.from("gifts").insert({
      name: form.name, emoji: form.emoji || null,
      cost_coins: Number(form.cost_coins), category: form.category,
    });
    if (error) return toast.error(error.message);
    toast.success("Gift added");
    setOpen(false);
    setForm({ name: "", emoji: "", cost_coins: "10", category: "general" });
    qc.invalidateQueries({ queryKey: ["gifts"] });
  };

  const toggleActive = async (id: string, v: boolean) => {
    await supabase.from("gifts").update({ is_active: v }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["gifts"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    await supabase.from("gifts").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["gifts"] });
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Gifts Catalog"
        subtitle="Manage the gifts users can send"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> New Gift</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Gift</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div><Label>Emoji</Label><Input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} placeholder="🎁" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Cost (coins) *</Label><Input type="number" value={form.cost_coins} onChange={(e) => setForm({ ...form, cost_coins: e.target.value })} /></div>
                  <div><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                </div>
              </div>
              <DialogFooter><Button onClick={create}>Add</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      {isLoading ? <Card className="p-6">Loading…</Card> :
        gifts.length === 0 ? <Card className="p-0"><EmptyState icon={Gift} title="No gifts" /></Card> :
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {gifts.map((g: any) => (
            <Card key={g.id} className="p-4 text-center relative">
              <div className="text-5xl mb-2">{g.emoji || "🎁"}</div>
              <div className="font-semibold">{g.name}</div>
              <div className="text-xs text-muted-foreground mb-2">{g.category}</div>
              <div className="text-amber-600 font-bold">{g.cost_coins} 🪙</div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <div className="flex items-center gap-2">
                  <Switch checked={g.is_active} onCheckedChange={(v) => toggleActive(g.id, v)} />
                  <span className="text-xs text-muted-foreground">Active</span>
                </div>
                <Button size="icon" variant="ghost" onClick={() => remove(g.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          ))}
        </div>
      }
    </div>
  );
}
