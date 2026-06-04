import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { ScrollText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/audit")({
  component: AuditPage,
});

function AuditPage() {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["audit"],
    queryFn: async () => (await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200)).data ?? [],
  });

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Audit Logs" subtitle="Every admin action recorded" />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          rows.length === 0 ? <EmptyState icon={ScrollText} title="No audit entries yet" hint="Admin actions will appear here as they happen." /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>When</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead>
              <TableHead>Entity</TableHead><TableHead>Meta</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell className="text-xs">{new Date(r.created_at).toLocaleString()}</TableCell>
                  <TableCell className="font-mono text-xs">{r.actor_id?.slice(0, 8) || "—"}</TableCell>
                  <TableCell className="font-medium">{r.action}</TableCell>
                  <TableCell className="text-xs">{r.entity_type} {r.entity_id?.slice(0, 8)}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{r.meta ? JSON.stringify(r.meta).slice(0, 60) : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
