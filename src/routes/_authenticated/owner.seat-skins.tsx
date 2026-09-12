import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/panel-ui";
import { Armchair, Search, Check } from "lucide-react";
import { toast } from "sonner";
import {
  SEAT_SKINS, DEFAULT_ROOM_ID, readSeatSkin, writeSeatSkin, type SeatSkin,
} from "@/lib/seat-skins";

export const Route = createFileRoute("/_authenticated/owner/seat-skins")({
  head: () => ({
    meta: [
      { title: "Seat Skins — Fun Together Panel" },
      { name: "description", content: "Search a room ID and switch premium seat skins on or off." },
      { property: "og:title", content: "Seat Skins — Fun Together Panel" },
      { property: "og:description", content: "Apply or remove seat skins for any room by ID." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SeatSkinsPage,
});

function SeatPreview({ skin, top, off }: { skin: SeatSkin; top?: boolean; off?: boolean }) {
  if (off) {
    return (
      <div className="relative h-14 w-14 grid place-items-center rounded-full bg-white/10 backdrop-blur-md">
        <Armchair className="h-5 w-5 text-white/50 blur-[1px]" />
      </div>
    );
  }
  const img = top ? skin.top : skin.normal;
  if (img) {
    return <img src={img} alt={skin.name} className="h-14 w-14 object-contain" draggable={false} />;
  }
  return (
    <div
      className="h-14 w-14 rounded-full ring-1 ring-inset ring-white/25 shadow-lg"
      style={{ backgroundImage: top ? skin.topCss : skin.normalCss }}
    />
  );
}

function SeatSkinsPage() {
  const [query, setQuery] = useState(DEFAULT_ROOM_ID);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [skinId, setSkinId] = useState(SEAT_SKINS[0].id);
  const selectedSkin = SEAT_SKINS.find((skin) => skin.id === skinId) ?? SEAT_SKINS[0];

  const search = () => {
    const id = query.trim();
    if (!id) return toast.error("রুম আইডি লিখুন");
    const cfg = readSeatSkin(id);
    setRoomId(id);
    setEnabled(cfg.enabled);
    setSkinId(cfg.skinId);
    toast.success(`Room ${id} লোড হয়েছে`);
  };

  const apply = (next: { enabled?: boolean; skinId?: string }) => {
    if (!roomId) {
      if (next.skinId) setSkinId(next.skinId);
      return toast.error("স্কিন চালু করতে আগে রুম আইডি সার্চ করুন");
    }
    const cfg = { enabled: next.enabled ?? enabled, skinId: next.skinId ?? skinId };
    setEnabled(cfg.enabled);
    setSkinId(cfg.skinId);
    writeSeatSkin(roomId, cfg);
    toast.success(cfg.enabled ? `Skin ON — ${SEAT_SKINS.find((s) => s.id === cfg.skinId)?.name}` : "Default (blur) seats");
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="Seat Skins"
        subtitle="রুম আইডি সার্চ করে সিট স্কিন চালু করুন — বন্ধ করলে ডিফল্ট ব্লার সিটে ফিরে যাবে।"
      />

      <Card className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex-1 flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Room ID (যেমন 10000000)"
          />
          <Button onClick={search} className="shrink-0">
            <Search className="h-4 w-4 mr-1" /> Search
          </Button>
        </div>
        {roomId && (
          <div className="flex items-center gap-3 sm:pl-4 sm:border-l border-border">
            <span className="text-sm text-muted-foreground">Skin</span>
            <Switch checked={enabled} onCheckedChange={(v) => apply({ enabled: v })} />
            <span className="text-sm font-medium">{enabled ? "ON" : "OFF"}</span>
          </div>
        )}
      </Card>

      <Card className="p-4">
            <div className="text-sm font-semibold mb-3">
              {roomId ? `Room ${roomId} — Live preview` : "Selected skin preview"}
            </div>
            <div className="flex items-end gap-4 rounded-xl bg-gradient-to-br from-primary/15 to-background p-4">
              <div className="flex flex-col items-center gap-1">
                <SeatPreview skin={selectedSkin} top off={roomId ? !enabled : false} />
                <span className="text-[11px] text-muted-foreground">Owner</span>
              </div>
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex flex-col items-center gap-1">
                  <SeatPreview skin={selectedSkin} off={roomId ? !enabled : false} />
                  <span className="text-[11px] text-muted-foreground">{n}</span>
                </div>
              ))}
            </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SEAT_SKINS.map((s) => {
              const active = s.id === skinId;
              return (
                <Button
                  key={s.id}
                  type="button"
                  variant="ghost"
                  onClick={() => apply({ skinId: s.id, enabled: true })}
                  className={`relative h-auto min-h-36 items-start justify-start whitespace-normal text-left rounded-lg border p-4 transition-all hover:-translate-y-0.5 ${
                    active ? "border-primary shadow-lg bg-primary/5" : "border-border bg-card/60"
                  }`}
                >
                  {active && (
                    <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <div className="flex items-center gap-3 mb-3">
                    <SeatPreview skin={s} top />
                    <SeatPreview skin={s} />
                  </div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
                </Button>
              );
            })}
      </div>
    </div>
  );
}
