import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Globe2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/countries")({
  component: CountriesPage,
});

function CountriesPage() {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["country-managers"],
    queryFn: async () => (await supabase.from("user_roles").select("*").eq("role", "country_manager")).data ?? [],
  });

  const grouped = items.reduce((acc: Record<string, any[]>, r: any) => {
    const k = r.scope_country || "Unassigned";
    (acc[k] ||= []).push(r);
    return acc;
  }, {});

  return (
    <div className="space-y-5 max-w-6xl">
      <PageHeader title="Country Managers" subtitle="Regional leadership by country" />
      {isLoading ? <Card className="p-6">Loading…</Card> :
        Object.keys(grouped).length === 0 ?
          <Card className="p-0"><EmptyState icon={Globe2} title="No country managers" hint="Assign the country_manager role to users from the Users page." /></Card> :
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(grouped).map(([country, rows]) => (
            <Card key={country} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{country}</h3>
                <Badge>{rows.length}</Badge>
              </div>
              <div className="space-y-2">
                {rows.map((r: any) => (
                  <div key={r.id} className="text-xs font-mono text-muted-foreground">{r.user_id.slice(0, 12)}…</div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      }
    </div>
  );
}
