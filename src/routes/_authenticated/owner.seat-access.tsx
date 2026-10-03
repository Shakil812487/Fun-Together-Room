import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Armchair, Crown, Search, Trash2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useSeatGrants, type SeatGrant, SVIP_SEAT_MODE, addGrant, setGrantActive, removeGrant } from "@/lib/seat-access";

export const Route = createFileRoute("/_authenticated/owner/seat-access")({
  head: () => ({
    meta: [
      { title: "23 Seat Access — Fun Together Panel" },
      { name: "description", content: "Grant the exclusive 23 seat room mode to SVIP, Prime and Official accounts." },
      { property: "og:title", content: "23 Seat Access — Fun Together Panel" },
      { property: "og:description", content: "Search a room or user ID and switch on the premium 23 seat mode." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SeatAccessPage,
});

const TIERS: SeatGrant["tier"][] = ["SVIP", "Prime", "Official"];

function SeatAccessPage() {
  const { grants } = useSeatGrants();
  const unlocked = grants.some((g) => g.active);
  const fail = (e: any) => toast.error(e?.message?.includes("row-level") ? "Only the Owner and verified senior officials can change 23 seat access" : (e?.message ?? "Failed"));
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SeatGrant["kind"]>("room");
  const [tier, setTier] = useState<SeatGrant["tier"]>("SVIP");

  const add = async () => {
    const id = query.trim();
    if (!id) return toast.error("Enter a room or user ID");
    if (grants.some((g) => g.id === id && g.kind === kind)) return toast.error("Already in the list");
    try { await addGrant({ id, kind, tier, active: true }); } catch (e) { return fail(e); }
    setQuery("");
    toast.success(`${SVIP_SEAT_MODE} seat mode unlocked for ${id}`);
  };

  const toggle = async (id: string, kind: SeatGrant["kind"], active: boolean) => {
    try { await setGrantActive(id, kind, active); } catch (e) { return fail(e); }
    toast.success(active ? `23 seat on for ${id}` : `23 seat off for ${id}`);
  };

  return (
    <div className="p-4 md:p-6">
      <PageHeader
        title="23 Seat Access"
        subtitle="Exclusive 23 seat mode for SVIP, Prime and Official accounts only."
        action={
          <Badge variant={unlocked ? "default" : "secondary"} className="gap-1">
            <Crown className="h-3 w-3" />
            {unlocked ? "Active" : "Locked"}
          </Badge>
        }
      />

      <Card className="p-4 mb-5">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              placeholder="Search room ID or user ID (e.g. 10000000)"
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            {(["room", "user"] as const).map((k) => (
              <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>
                {k === "room" ? "Room ID" : "User ID"}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            {TIERS.map((t) => (
              <Button key={t} size="sm" variant={tier === t ? "default" : "outline"} onClick={() => setTier(t)}>
                {t}
              </Button>
            ))}
          </div>
          <Button onClick={add} className="gap-2">
            <Armchair className="h-4 w-4" />
            Enable 23 Seat
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          Everyone else is capped at 20 seats (2, 5, 8, 9, 12, 15, 20).
        </p>
      </Card>

      {grants.length === 0 ? (
        <EmptyState icon={Crown} title="No 23 seat grants yet" hint="Search an ID above and switch it on." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {grants.map((g) => (
            <Card key={`${g.kind}-${g.id}`} className="p-4 flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-400/40 to-amber-700/20">
                <Crown className="h-5 w-5 text-amber-400" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{g.id}</div>
                <div className="text-xs text-muted-foreground">
                  {g.kind === "room" ? "Room" : "User"} · {g.tier} · {new Date(g.at).toLocaleDateString()}
                </div>
              </div>
              <Switch checked={g.active} onCheckedChange={(v) => toggle(g.id, g.kind, v)} />
              <Button
                size="icon"
                variant="ghost"
                onClick={async () => { try { await removeGrant(g.id, g.kind); toast.success("Removed"); } catch (e) { fail(e); } }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
