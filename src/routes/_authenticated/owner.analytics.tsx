import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { PageHeader, StatCard } from "@/components/panel-ui";
import { BarChart3, Users, Home, Building2, Coins, Gift, Receipt, Mic2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/analytics")({
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["owner-analytics"],
    queryFn: async () => {
      const [u, r, a, h, g, c, t] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("rooms").select("*", { count: "exact", head: true }),
        supabase.from("agencies").select("*", { count: "exact", head: true }),
        supabase.from("hosts").select("*", { count: "exact", head: true }),
        supabase.from("gifts").select("*", { count: "exact", head: true }),
        supabase.from("coin_packages").select("*", { count: "exact", head: true }),
        supabase.from("transactions").select("amount_coins,amount_usd"),
      ]);
      const totalCoins = (t.data ?? []).reduce((s: number, x: any) => s + Number(x.amount_coins || 0), 0);
      const totalUsd = (t.data ?? []).reduce((s: number, x: any) => s + Number(x.amount_usd || 0), 0);
      return {
        users: u.count ?? 0, rooms: r.count ?? 0, agencies: a.count ?? 0,
        hosts: h.count ?? 0, gifts: g.count ?? 0, packages: c.count ?? 0,
        totalCoins, totalUsd, txnCount: t.data?.length ?? 0,
      };
    },
  });

  const stats = [
    { label: "Total Users", value: data?.users ?? 0, icon: Users, color: "from-blue-500 to-cyan-500" },
    { label: "Active Rooms", value: data?.rooms ?? 0, icon: Home, color: "from-purple-500 to-pink-500" },
    { label: "Agencies", value: data?.agencies ?? 0, icon: Building2, color: "from-green-500 to-emerald-500" },
    { label: "Hosts", value: data?.hosts ?? 0, icon: Mic2, color: "from-amber-500 to-orange-500" },
    { label: "Gifts Listed", value: data?.gifts ?? 0, icon: Gift, color: "from-rose-500 to-pink-500" },
    { label: "Coin Packages", value: data?.packages ?? 0, icon: Coins, color: "from-yellow-500 to-amber-500" },
    { label: "Transactions", value: data?.txnCount ?? 0, icon: Receipt, color: "from-indigo-500 to-purple-500" },
    { label: "Revenue (USD)", value: `$${(data?.totalUsd ?? 0).toFixed(2)}`, icon: BarChart3, color: "from-teal-500 to-cyan-500" },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader title="Analytics" subtitle="Realtime platform metrics" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s) => <StatCard key={s.label} {...s} loading={isLoading} />)}
      </div>
      <Card className="p-5">
        <h2 className="font-semibold mb-2">Coin Flow</h2>
        <p className="text-sm text-muted-foreground">
          Total coins moved across all transactions: <span className="font-mono font-semibold text-foreground">{data?.totalCoins.toLocaleString() ?? 0}</span>
        </p>
      </Card>
    </div>
  );
}
