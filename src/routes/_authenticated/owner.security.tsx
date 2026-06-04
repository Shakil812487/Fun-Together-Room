import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { PageHeader, StatCard } from "@/components/panel-ui";
import { ShieldCheck, Ban, ScrollText, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/security")({
  component: SecurityPage,
});

function SecurityPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["security-overview"],
    queryFn: async () => {
      const [b, a, st] = await Promise.all([
        supabase.from("bans").select("*", { count: "exact", head: true }).eq("is_active", true),
        supabase.from("audit_logs").select("*", { count: "exact", head: true }),
        supabase.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "security_team"),
      ]);
      return { activeBans: b.count ?? 0, auditCount: a.count ?? 0, securityStaff: st.count ?? 0 };
    },
  });

  return (
    <div className="space-y-5 max-w-5xl">
      <PageHeader title="Security" subtitle="Platform safety and integrity" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Active Bans" value={data?.activeBans ?? 0} icon={Ban} color="from-red-500 to-orange-500" loading={isLoading} />
        <StatCard label="Audit Entries" value={data?.auditCount ?? 0} icon={ScrollText} color="from-blue-500 to-cyan-500" loading={isLoading} />
        <StatCard label="Security Staff" value={data?.securityStaff ?? 0} icon={ShieldCheck} color="from-emerald-500 to-teal-500" loading={isLoading} />
      </div>
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
          <div>
            <h3 className="font-semibold">Security Best Practices</h3>
            <ul className="text-sm text-muted-foreground mt-2 space-y-1 list-disc list-inside">
              <li>Rotate API keys quarterly</li>
              <li>Review audit logs weekly</li>
              <li>Enable 2FA for all staff accounts</li>
              <li>Investigate transactions over $1000 manually</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
