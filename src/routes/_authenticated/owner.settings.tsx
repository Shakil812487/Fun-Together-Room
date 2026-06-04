import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/panel-ui";
import { Settings as SettingsIcon, Cloud, Globe, Bell } from "lucide-react";

export const Route = createFileRoute("/_authenticated/owner/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const sections = [
    { icon: Cloud, title: "Backend", desc: "Database, auth, edge functions — manage in Cloud", value: "Lovable Cloud" },
    { icon: Globe, title: "Default Country", desc: "Default region for new agencies", value: "Bangladesh" },
    { icon: Bell, title: "Notifications", desc: "Realtime alerts for bans, big transactions, tickets", value: "Enabled" },
    { icon: SettingsIcon, title: "App Version", desc: "Current platform version", value: "1.0.0" },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader title="Settings" subtitle="Platform configuration" />
      <div className="space-y-3">
        {sections.map((s) => (
          <Card key={s.title} className="p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <s.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium">{s.title}</div>
              <div className="text-xs text-muted-foreground">{s.desc}</div>
            </div>
            <div className="text-sm font-mono text-muted-foreground">{s.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
