import { createFileRoute } from "@tanstack/react-router";
import {
  Share2, Power, Trophy, Users, Pencil,
  Volume2, MessageCircle, Gift, LayoutGrid, Crown, Sparkles, Home,
} from "lucide-react";
import seatSkin from "@/assets/seat-skin.png";

export const Route = createFileRoute("/")({
  component: VoiceRoom,
});

function VoiceRoom() {
  return (
    <div className="relative min-h-screen overflow-hidden font-body text-foreground">
      {/* Castle / sky background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.55_0.18_350)] via-[oklch(0.45_0.16_340)] to-[oklch(0.32_0.12_330)]" />
      <div
        className="absolute inset-0 opacity-70 mix-blend-screen"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 40%, oklch(0.78 0.18 350 / 0.5), transparent 60%), radial-gradient(ellipse at 80% 10%, oklch(0.85 0.15 30 / 0.35), transparent 50%)",
        }}
      />
      {/* floating hearts */}
      <div className="pointer-events-none absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <Sparkles
            key={i}
            className="absolute text-pink/50"
            style={{
              top: `${(i * 53) % 90}%`,
              left: `${(i * 37 + 10) % 92}%`,
              width: `${10 + (i % 3) * 4}px`,
              height: `${10 + (i % 3) * 4}px`,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-md px-3 pb-24 pt-2">
        {/* Header */}
        <header className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl bg-black/30 backdrop-blur-md border border-white/10 pl-1 pr-2.5 py-1">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-600 text-[7px] font-black leading-tight text-black text-center">
              <div>
                THIS IS<br/>SHAKIL<br/>THE<br/>PUBLIC<br/>FIGURE
              </div>
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[12px] font-bold tracking-wide">
                <Crown className="h-3 w-3 text-amber-300" fill="currentColor" />
                <span className="text-amber-100">AGENT SQUAD</span>
                <Crown className="h-3 w-3 text-amber-300" fill="currentColor" />
              </div>
              <div className="flex items-center gap-1 text-[10px] text-white/80">
                <span>ID:10580549</span>
                <Users className="h-2.5 w-2.5" />
                <span>1</span>
              </div>
            </div>
            <div className="ml-1 grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-b from-red-500 to-red-700 text-[12px] font-black text-white border border-amber-300/60 shadow-[0_0_8px_oklch(0.7_0.2_30/0.6)]">
              9
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <IconBtn><Home className="h-4 w-4" /></IconBtn>
            <IconBtn><Share2 className="h-4 w-4" /></IconBtn>
            <IconBtn><Power className="h-4 w-4" /></IconBtn>
          </div>
        </header>

        {/* trophy + badge */}
        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-black/30 backdrop-blur-md border border-white/10 px-2 py-0.5">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            <span className="text-[12px] font-bold text-amber-200">27M</span>
            <span className="text-amber-200">›</span>
          </div>
          <div className="relative flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-700 to-emerald-900 border-2 border-amber-300 px-3 py-0.5 shadow-[0_0_10px_oklch(0.7_0.2_140/0.5)]">
            <div className="absolute -left-2 grid h-5 w-5 place-items-center rounded-full bg-gradient-to-b from-emerald-400 to-emerald-700 border border-amber-300 text-[10px] font-black text-white">2</div>
            <span className="ml-3 text-[11px] font-black tracking-wider text-amber-200" style={{ fontFamily: "serif" }}>AGENT SQUAD</span>
          </div>
          <div className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-900 border border-fuchsia-300/60 shadow-pink">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-fuchsia-200 to-purple-700" />
          </div>
        </div>

        {/* Owner seat */}
        <div className="mt-5 grid place-items-center">
          <div className="relative">
            <div className="absolute -inset-10 bg-[radial-gradient(ellipse_at_center,oklch(0.85_0.15_350/0.6),transparent_60%)] blur-xl" />
            {/* wings illustration via gradient */}
            <div className="relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[oklch(0.4_0.1_140)] to-[oklch(0.18_0.06_140)] border-2 border-amber-300 shadow-[0_0_30px_oklch(0.82_0.16_85/0.7)] overflow-hidden">
              <Crown className="absolute -top-3 left-1/2 -translate-x-1/2 h-5 w-5 text-amber-300" fill="currentColor" />
              <img src={seatSkin} alt="" loading="lazy" width={1024} height={1024} className="relative h-14 w-14 object-contain drop-shadow" />
            </div>
          </div>
          <div className="mt-2 text-[13px] font-semibold text-white drop-shadow">Owner</div>
        </div>

        {/* Seats top row: 5-8 */}
        <div className="mt-4 grid grid-cols-4 gap-2 place-items-center">
          {[5, 6, 7, 8].map((n) => <LockedSeat key={n} n={n} />)}
        </div>
        {/* Seats bottom row: 1-4 */}
        <div className="mt-3 grid grid-cols-4 gap-2 place-items-center">
          {[1, 2, 3, 4].map((n) => <LockedSeat key={n} n={n} />)}
        </div>

        {/* Notices */}
        <div className="mt-4 space-y-2">
          <div className="rounded-xl bg-black/40 backdrop-blur-md border border-white/10 px-3 py-2">
            <p className="text-[12px] leading-snug text-cyan">
              Welcome to <span className="font-bold">Hapi</span>! Please respect each other and talk politely. Abusing, third-party advertising, fake official information and politically sensitive topics are strictly prohibited. Please report if you find these situations.
            </p>
          </div>
          <div className="rounded-xl bg-black/40 backdrop-blur-md border border-white/10 px-3 py-2 text-[12px] text-white/95">
            Welcome <span className="font-bold text-cyan">SHAKIL</span> ✌️ enterd room
          </div>
          <div className="rounded-xl bg-black/40 backdrop-blur-md border border-white/10 px-3 py-2 text-[12px] text-white/95">
            <div className="flex items-center gap-1 mb-0.5">
              <span>Announcement:</span>
              <Pencil className="h-3 w-3" />
            </div>
            <div>Hello Dear.</div>
            <div className="mt-1.5">Always Remember Your Behaviour Your Identity... So Give Respect And Take Respect... Thank You.</div>
          </div>
        </div>
      </div>

      {/* Side floating banners */}
      <div className="absolute right-2 top-[230px] w-[68px] space-y-2">
        <div className="rounded-lg bg-gradient-to-b from-amber-500 to-amber-800 border border-amber-300 p-1.5 text-center shadow-gold">
          <div className="text-[8px] font-black leading-tight text-white">Permanent gift<br/>Medal discount</div>
          <div className="mt-0.5 text-[10px] font-black text-amber-100">75% off</div>
        </div>
        <div className="rounded-lg bg-gradient-to-b from-sky-400 to-sky-700 border border-sky-200 p-2 grid place-items-center">
          <div className="h-10 w-10 rounded-md bg-white/80 grid place-items-center text-lg">🐻</div>
        </div>
      </div>

      {/* Bottom dock */}
      <nav className="fixed inset-x-0 bottom-0 z-30 bg-black/50 backdrop-blur-xl border-t border-white/10">
        <div className="mx-auto flex max-w-md items-center gap-2 px-3 py-2">
          <button className="grid h-9 w-9 place-items-center rounded-full bg-white/10 border border-white/10">
            <Volume2 className="h-4 w-4" />
          </button>
          <button className="flex h-9 flex-1 items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 text-[12px] text-white/70">
            <MessageCircle className="h-3.5 w-3.5" />
            Say hi...
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-full bg-white/10 border border-white/10">
            <MessageCircle className="h-4 w-4" />
          </button>
          <button className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-amber-300 via-pink to-fuchsia-600 shadow-pink border-2 border-amber-200">
            <Gift className="h-5 w-5 text-white" />
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-full bg-white/10 border border-white/10">
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}

function IconBtn({ children }: { children: React.ReactNode }) {
  return (
    <button className="grid h-9 w-9 place-items-center rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white/90">
      {children}
    </button>
  );
}

function LockedSeat({ n }: { n: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-16 w-16 rounded-full bg-gradient-to-br from-[oklch(0.35_0.08_140)] to-[oklch(0.18_0.06_140)] border-2 border-amber-300/80 shadow-[0_0_12px_oklch(0.7_0.18_85/0.5),inset_0_0_8px_oklch(0.2_0.05_140/0.8)] grid place-items-center overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 50% 50%, oklch(0.6 0.12 85 / 0.4), transparent 70%)" }} />
        <img src={seatSkin} alt="" loading="lazy" width={1024} height={1024} className="relative h-11 w-11 object-contain drop-shadow" />
      </div>
      <div className="text-[11px] font-medium text-white/90 drop-shadow">No.{n}</div>
    </div>
  );
}
