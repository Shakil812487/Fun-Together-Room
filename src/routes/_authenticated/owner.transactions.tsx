import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Receipt } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/transactions")({
  component: TransactionsPage,
});

function TransactionsPage() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: async () => (await supabase.from("transactions").select("*").order("created_at", { ascending: false }).limit(200)).data ?? [],
  });

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Transactions" subtitle="Recent coin & money movements" />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          rows.length === 0 ? <EmptyState icon={Receipt} title="No transactions yet" /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>When</TableHead><TableHead>Type</TableHead><TableHead>Coins</TableHead>
              <TableHead>USD</TableHead><TableHead>Status</TableHead><TableHead>User</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((t: any) => (
                <TableRow key={t.id}>
                  <TableCell className="text-xs">{new Date(t.created_at).toLocaleString()}</TableCell>
                  <TableCell><Badge variant="outline">{t.type}</Badge></TableCell>
                  <TableCell className="font-mono">{t.amount_coins?.toLocaleString()}</TableCell>
                  <TableCell className="font-mono">{t.amount_usd ? `$${t.amount_usd}` : "—"}</TableCell>
                  <TableCell><Badge>{t.status}</Badge></TableCell>
                  <TableCell className="font-mono text-xs">{t.user_id?.slice(0, 8) || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
