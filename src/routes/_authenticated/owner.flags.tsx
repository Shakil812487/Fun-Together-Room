import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/panel-ui";
import { ToggleLeft } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/owner/flags")({
  component: FlagsPage,
});

function FlagsPage() {
  const qc = useQueryClient();
  const { data: flags = [], isLoading } = useQuery({
    queryKey: ["feature_flags"],
    queryFn: async () => {
      const { data } = await supabase.from("feature_flags").select("*").order("key");
      return data ?? [];
    },
  });

  const toggle = async (key: string, enabled: boolean) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("feature_flags")
      .update({ enabled: !enabled, updated_by: user?.id, updated_at: new Date().toISOString() })
      .eq("key", key);
    if (error) return toast.error(error.message);
    toast.success(`${key} → ${!enabled ? "ON" : "OFF"}`);
    qc.invalidateQueries({ queryKey: ["feature_flags"] });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="Feature Flags"
        subtitle="প্ল্যাটফর্ম-ব্যাপী ফিচার চালু/বন্ধ করুন এক ক্লিকে।"
      />
      <Card className="p-0">
        {isLoading ? <div className="p-6">Loading…</div> :
          <div className="divide-y">
            {flags.map((f: any) => (
              <div key={f.key} className="flex items-center justify-between p-4">
                <div>
                  <div className="font-medium flex items-center gap-2">
                    <ToggleLeft className="h-4 w-4 text-muted-foreground" />
                    {f.key}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{f.description}</div>
                </div>
                <Switch checked={f.enabled} onCheckedChange={() => toggle(f.key, f.enabled)} />
              </div>
            ))}
          </div>
        }
      </Card>
    </div>
  );
}
