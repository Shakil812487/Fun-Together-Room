import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Wallet } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/payouts")({
  component: PayoutsPage,
});

function PayoutsPage() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["payouts"],
    queryFn: async () => (await supabase.from("transactions").select("*").eq("type", "payout").order("created_at", { ascending: false })).data ?? [],
  });

  const total = rows.reduce((s: number, r: any) => s + Number(r.amount_usd || 0), 0);

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Payouts" subtitle={`Total paid out: $${total.toFixed(2)}`} />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          rows.length === 0 ? <EmptyState icon={Wallet} title="No payouts yet" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Date</TableHead><TableHead>Recipient</TableHead>
              <TableHead>USD</TableHead><TableHead>Status</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell className="text-xs">{new Date(p.created_at).toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-xs">{p.user_id?.slice(0, 8)}</TableCell>
                  <TableCell className="font-mono">${p.amount_usd}</TableCell>
                  <TableCell><Badge>{p.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
