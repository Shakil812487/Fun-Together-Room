import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { LifeBuoy } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/support")({
  component: SupportPage,
});

function SupportPage() {
  const qc = useQueryClient();
  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await supabase.from("support_tickets").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const update = async (id: string, status: string) => {
    await supabase.from("support_tickets").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["tickets"] });
    toast.success("Updated");
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Support Tickets" subtitle="Customer queries and complaints" />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          tickets.length === 0 ? <EmptyState icon={LifeBuoy} title="Inbox empty" hint="No tickets yet." /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>Subject</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {tickets.map((t: any) => (
                <TableRow key={t.id}>
                  <TableCell><div className="font-medium">{t.subject}</div><div className="text-xs text-muted-foreground line-clamp-1">{t.body}</div></TableCell>
                  <TableCell><Badge variant={t.priority === "high" ? "destructive" : "secondary"}>{t.priority}</Badge></TableCell>
                  <TableCell>
                    <Select value={t.status} onValueChange={(v) => update(t.id, v)}>
                      <SelectTrigger className="h-7 w-32 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-xs">{new Date(t.created_at).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
