import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Ghost, LogIn, LogOut as LogOutIcon } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/impersonate")({
  component: ImpersonatePage,
});

function ImpersonatePage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ target_user_id: "", reason: "" });

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["impersonation_sessions"],
    queryFn: async () => {
      const { data } = await supabase.from("impersonation_sessions")
        .select("*").order("started_at", { ascending: false }).limit(50);
      return data ?? [];
    },
  });

  const start = async () => {
    if (!form.target_user_id) return toast.error("Target user ID দরকার");
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("impersonation_sessions").insert({
      actor_id: user!.id, target_user_id: form.target_user_id, reason: form.reason || null,
    });
    if (error) return toast.error(error.message);
    toast.success("স্টেলথ সেশন শুরু — কেউ জানবে না");
    setForm({ target_user_id: "", reason: "" });
    qc.invalidateQueries({ queryKey: ["impersonation_sessions"] });
  };

  const end = async (id: string) => {
    await supabase.from("impersonation_sessions")
      .update({ is_active: false, ended_at: new Date().toISOString() }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["impersonation_sessions"] });
    toast.success("সেশন শেষ");
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader
        title="Stealth Impersonation"
        subtitle="রিয়েল টাইমে যেকোনো ইউজারের আইডিতে নিঃশব্দে ঢুকুন — টার্গেট কখনো বুঝবে না।"
      />

      <Card className="p-5 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <div className="flex items-center gap-2 mb-3">
          <Ghost className="h-5 w-5 text-primary" />
          <div className="font-semibold">নতুন স্টেলথ সেশন</div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Target User ID *</Label>
            <Input value={form.target_user_id} onChange={(e) => setForm({ ...form, target_user_id: e.target.value })} placeholder="uuid" />
          </div>
          <div><Label>Reason (internal)</Label>
            <Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="যেমন: abuse investigation" />
          </div>
        </div>
        <Button className="mt-3" onClick={start}><LogIn className="h-4 w-4 mr-1" /> Enter as User</Button>
        <p className="text-xs text-muted-foreground mt-3">
          ⚠️ এই অ্যাকশন audit log-এ স্থায়ীভাবে রেকর্ড থাকবে (শুধু owner দেখতে পায়)। টার্গেট ইউজার কোনো নোটিফিকেশন পাবে না।
        </p>
      </Card>

      <div>
        <div className="text-sm font-semibold mb-2">সাম্প্রতিক সেশন</div>
        <Card className="p-0 overflow-hidden">
          {isLoading ? <div className="p-6">Loading…</div> :
            sessions.length === 0 ? <EmptyState icon={Ghost} title="কোনো সেশন নেই" /> :
            <Table>
              <TableHeader><TableRow>
                <TableHead>Target</TableHead><TableHead>Reason</TableHead>
                <TableHead>Started</TableHead><TableHead>Ended</TableHead>
                <TableHead>Status</TableHead><TableHead></TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {sessions.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.target_user_id.slice(0, 12)}</TableCell>
                    <TableCell className="text-sm">{s.reason ?? "—"}</TableCell>
                    <TableCell className="text-xs">{new Date(s.started_at).toLocaleString()}</TableCell>
                    <TableCell className="text-xs">{s.ended_at ? new Date(s.ended_at).toLocaleString() : "—"}</TableCell>
                    <TableCell>{s.is_active ? <Badge>Active</Badge> : <Badge variant="outline">Ended</Badge>}</TableCell>
                    <TableCell>
                      {s.is_active && (
                        <Button size="sm" variant="outline" onClick={() => end(s.id)}>
                          <LogOutIcon className="h-3 w-3 mr-1" /> End
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
        </Card>
      </div>
    </div>
  );
}
