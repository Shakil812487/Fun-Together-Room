import * as React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-5">
      <div className="min-w-0">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label, value, icon: Icon, color = "from-primary/40 to-primary/10", loading,
}: { label: string; value: React.ReactNode; icon: any; color?: string; loading?: boolean }) {
  return (
    <Card className="p-4 relative overflow-hidden">
      <div className={`absolute top-0 right-0 h-20 w-20 rounded-full bg-gradient-to-br ${color} opacity-30 -translate-y-6 translate-x-6`} />
      <Icon className="h-5 w-5 text-muted-foreground mb-2" />
      <div className="text-2xl font-bold">{loading ? <Skeleton className="h-7 w-16" /> : value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </Card>
  );
}

export function EmptyState({ icon: Icon, title, hint }: { icon: any; title: string; hint?: string }) {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <Icon className="h-10 w-10 mx-auto mb-3 opacity-40" />
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="text-xs mt-1">{hint}</p>}
    </div>
  );
}
