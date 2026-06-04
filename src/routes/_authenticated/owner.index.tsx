import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Users, Crown, ShieldCheck, Building2, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/owner/")({
  component: OverviewPage,
});

function OverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["owner-overview"],
    queryFn: async () => {
      const [profilesRes, rolesRes, myRolesRes] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("user_roles").select("role"),
        supabase.rpc("get_my_roles"),
      ]);
      const roleCounts: Record<string, number> = {};
      (rolesRes.data ?? []).forEach((r: any) => {
        roleCounts[r.role] = (roleCounts[r.role] ?? 0) + 1;
      });
      return {
        userCount: profilesRes.count ?? 0,
        owners: roleCounts.owner ?? 0,
        admins: (roleCounts.super_admin ?? 0) + (roleCounts.bd_admin ?? 0),
        agencies: roleCounts.agency ?? 0,
        myRoles: (myRolesRes.data ?? []).map((r: any) => r.role),
      };
    },
  });

  const stats = [
    { label: "Total Users", value: data?.userCount ?? 0, icon: Users, color: "from-blue-500 to-cyan-500" },
    { label: "Owners", value: data?.owners ?? 0, icon: Crown, color: "from-amber-500 to-orange-500" },
    { label: "Admins", value: data?.admins ?? 0, icon: ShieldCheck, color: "from-purple-500 to-pink-500" },
    { label: "Agencies", value: data?.agencies ?? 0, icon: Building2, color: "from-green-500 to-emerald-500" },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">স্বাগতম, Owner 👋</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isLoading ? "লোড হচ্ছে…" : `আপনার role: ${data?.myRoles.join(", ") || "user"}`}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 relative overflow-hidden">
            <div className={`absolute top-0 right-0 h-20 w-20 rounded-full bg-gradient-to-br ${s.color} opacity-10 -translate-y-6 translate-x-6`} />
            <s.icon className="h-5 w-5 text-muted-foreground mb-2" />
            <div className="text-2xl font-bold">
              {isLoading ? <Skeleton className="h-7 w-12" /> : s.value}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <h2 className="font-semibold mb-3">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <Link to="/owner/users" className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Manage Users & Roles</div>
                <div className="text-xs text-muted-foreground">Assign owner, admin, host roles</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
          <Link to="/" className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Crown className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Open Voice Room</div>
                <div className="text-xs text-muted-foreground">Go to the live room</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
