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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Plus, Coins, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/coins")({
  component: CoinsPage,
});

function CoinsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", coins: "100", price_usd: "0.99", bonus_coins: "0", sort_order: "0" });

  const { data: packs = [], isLoading } = useQuery({
    queryKey: ["coin-packages"],
    queryFn: async () => (await supabase.from("coin_packages").select("*").order("sort_order")).data ?? [],
  });

  const create = async () => {
    if (!form.name) return toast.error("Name required");
    const { error } = await supabase.from("coin_packages").insert({
      name: form.name, coins: Number(form.coins), price_usd: Number(form.price_usd),
      bonus_coins: Number(form.bonus_coins), sort_order: Number(form.sort_order),
    });
    if (error) return toast.error(error.message);
    toast.success("Package added");
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["coin-packages"] });
  };

  const toggle = async (id: string, v: boolean) => {
    await supabase.from("coin_packages").update({ is_active: v }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["coin-packages"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    await supabase.from("coin_packages").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["coin-packages"] });
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <PageHeader
        title="Coin Packages"
        subtitle="Set the in-app coin top-up packages"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> New Package</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Coin Package</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Coins *</Label><Input type="number" value={form.coins} onChange={(e) => setForm({ ...form, coins: e.target.value })} /></div>
                  <div><Label>Price USD *</Label><Input type="number" step="0.01" value={form.price_usd} onChange={(e) => setForm({ ...form, price_usd: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Bonus Coins</Label><Input type="number" value={form.bonus_coins} onChange={(e) => setForm({ ...form, bonus_coins: e.target.value })} /></div>
                  <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} /></div>
                </div>
              </div>
              <DialogFooter><Button onClick={create}>Add</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          packs.length === 0 ? <EmptyState icon={Coins} title="No packages" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Name</TableHead><TableHead>Coins</TableHead><TableHead>Bonus</TableHead>
              <TableHead>Price</TableHead><TableHead>Active</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {packs.map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="font-mono">{p.coins.toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-amber-600">+{p.bonus_coins}</TableCell>
                  <TableCell>${p.price_usd}</TableCell>
                  <TableCell><Switch checked={p.is_active} onCheckedChange={(v) => toggle(p.id, v)} /></TableCell>
                  <TableCell><Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
