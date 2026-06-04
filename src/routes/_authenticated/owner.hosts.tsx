import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Mic2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/hosts")({
  component: HostsPage,
});

function HostsPage() {
  const { data: hosts = [], isLoading } = useQuery({
    queryKey: ["hosts"],
    queryFn: async () => (await supabase.from("hosts").select("*").order("joined_at", { ascending: false })).data ?? [],
  });

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Hosts" subtitle="Voice room hosts and their performance" />
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          hosts.length === 0 ? <EmptyState icon={Mic2} title="No hosts yet" hint="Add hosts from the Users page by assigning the host role." /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>User</TableHead><TableHead>Tier</TableHead><TableHead>Target</TableHead>
              <TableHead>Earnings</TableHead><TableHead>Status</TableHead><TableHead>Joined</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {hosts.map((h: any) => (
                <TableRow key={h.id}>
                  <TableCell className="font-mono text-xs">{h.user_id.slice(0, 8)}</TableCell>
                  <TableCell><Badge>{h.tier}</Badge></TableCell>
                  <TableCell>{h.monthly_target}</TableCell>
                  <TableCell className="font-mono">{h.monthly_earnings?.toLocaleString()}</TableCell>
                  <TableCell><Badge variant={h.status === "active" ? "default" : "secondary"}>{h.status}</Badge></TableCell>
                  <TableCell className="text-xs">{new Date(h.joined_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
