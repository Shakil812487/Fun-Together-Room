import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { UserCog } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/staff")({
  component: StaffPage,
});

const STAFF_ROLES = [
  "owner", "owner_assistant", "global_team", "security_team",
  "country_manager", "super_admin", "bd_admin", "cs_lead", "cs_agent",
] as const;

function StaffPage() {
  const { data: staff = [], isLoading } = useQuery({
    queryKey: ["staff-roles"],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("*").in("role", STAFF_ROLES).order("assigned_at", { ascending: false });
      return data ?? [];
    },
  });

  const byRole = staff.reduce((acc: Record<string, number>, r: any) => {
    acc[r.role] = (acc[r.role] ?? 0) + 1; return acc;
  }, {});

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Roles & Staff" subtitle="All admin & staff role assignments" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {STAFF_ROLES.map((r) => (
          <Card key={r} className="p-3">
            <div className="text-xs text-muted-foreground">{r}</div>
            <div className="text-xl font-bold">{byRole[r] ?? 0}</div>
          </Card>
        ))}
      </div>
      <Card className="p-0 overflow-hidden">
        {isLoading ? <div className="p-6">Loading…</div> :
          staff.length === 0 ? <EmptyState icon={UserCog} title="No staff assigned yet" hint="Assign roles from the Users page." /> :
          <Table>
            <TableHeader><TableRow>
              <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Scope</TableHead><TableHead>Assigned</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {staff.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.user_id.slice(0, 8)}</TableCell>
                  <TableCell><Badge>{s.role}</Badge></TableCell>
                  <TableCell className="text-xs">{s.scope_country || s.scope_agency_id?.slice(0, 8) || "—"}</TableCell>
                  <TableCell className="text-xs">{new Date(s.assigned_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        }
      </Card>
    </div>
  );
}
