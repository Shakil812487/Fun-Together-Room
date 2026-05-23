import { createFileRoute } from "@tanstack/react-router";
import {
  ChevronLeft, Share2, MoreHorizontal, Power, Flame, Gem, Shield,
  Mic, MicOff, Crown, Gift, Smile, Music, Gamepad2, LayoutGrid,
  Megaphone, Sparkles, ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: VoiceRoom,
});

const seed = (i: number) => `https://i.pravatar.cc/200?img=${i}`;

const hosts = [
  { name: "Aria", img: seed(47), muted: false },
  { name: "Kairo", img: seed(12), muted: false, crown: true },
  { name: "Lina", img: seed: () => undefined, img2: seed(45) },
];

function VoiceRoom() {
  const hostSeats = [
    { name: "Aria", img: seed(47), muted: false },
    { name: "Kairo", img: seed(12), muted: false, crown: true },
    { name: "Lina", img: seed(45), muted: false },
  ];
  const seats = Array.from({ length: 20 }, (_, i) => ({
    n: i + 1,
    img: seed(((i * 7) % 70) + 1),
    muted: i % 3 !== 0,
    speaking: i === 2 || i === 8 || i === 14,
  }));

  return (
    <div className="min-h-screen bg-room font-body text-foreground">
      {/* ambient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute top-40 -right-10 h-72 w-72 rounded-full bg-pink/20 blur-3xl" />
        <div className="absolute bottom-20 left-0 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-md px-4 pb-32 pt-4">
        {/* Header */}
        <header className="flex items-start gap-3">
          <button className="grid h-10 w-10 place-items-center rounded-full bg-card/70 backdrop-blur-md border border-border/60">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-tight">FT Meeting Room</h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span>ID: 20240520</span>
              <span className="flex items-center gap-1">
                <span className="opacity-70">👥</span> 128
              </span>
              <button className="ml-1 rounded-full bg-primary px-3 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-glow">
                Follow
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {[Shield, Share2, MoreHorizontal, Power].map((Icon, i) => (
              <button key={i} className="grid h-9 w-9 place-items-center rounded-full bg-card/60 backdrop-blur-md border border-border/60 hover:bg-card transition">
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </header>

        {/* Stats + Notice */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-card/60 backdrop-blur-md px-3 py-1.5 border border-border/60">
              <Flame className="h-3.5 w-3.5 text-destructive" />
              <span className="text-xs font-semibold">22.8K</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-card/60 backdrop-blur-md px-3 py-1.5 border border-border/60">
              <Gem className="h-3.5 w-3.5 text-accent" />
              <span className="text-xs font-semibold">3.2M</span>
            </div>
          </div>
          <button className="flex items-center gap-1 rounded-full bg-card/60 backdrop-blur-md px-3 py-1.5 border border-border/60 text-xs">
            Room Notice <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Host seats */}
        <section className="mt-8 grid grid-cols-3 gap-4 place-items-center">
          {hostSeats.map((h, i) => (
            <HostSeat key={i} {...h} center={i === 1} />
          ))}
        </section>

        {/* Top gifter badge floating right */}
        <div className="relative -mt-28 mb-6 ml-auto w-28">
          <div className="rounded-2xl bg-gradient-to-b from-accent/30 to-primary/20 p-2 backdrop-blur-md border border-accent/40 shadow-gold">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider">
              <Crown className="h-3 w-3 text-accent" />
              <span className="shimmer-text">Top Gifter</span>
            </div>
            <div className="mt-1.5 flex flex-col items-center">
              <img src={seed(32)} alt="Top gifter" className="h-10 w-10 rounded-full border-2 border-accent object-cover" />
              <div className="mt-1 text-[11px] font-semibold">Prince</div>
              <div className="flex items-center gap-0.5 text-[10px] text-accent">
                <Gem className="h-2.5 w-2.5" /> 99.9K
              </div>
            </div>
          </div>
        </div>

        {/* Audience grid */}
        <section className="mt-2 grid grid-cols-5 gap-y-5 gap-x-2">
          {seats.map((s) => (
            <Seat key={s.n} {...s} />
          ))}
        </section>

        {/* Welcome banner */}
        <div className="mt-8 relative overflow-hidden rounded-2xl bg-notice border border-accent/30 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/20 border border-accent/40">
              <Megaphone className="h-4 w-4 text-accent" />
            </div>
            <p className="text-[13px] text-foreground/90">
              Welcome to <span className="font-semibold text-accent">Fun Together</span>! Please be respectful to all users.
            </p>
          </div>
          <Sparkles className="absolute -right-2 -top-2 h-16 w-16 text-pink/40" />
        </div>

        {/* Chat */}
        <section className="mt-5 space-y-3">
          {[
            { name: "Mahiya", img: seed(20), msg: "Hi everyone! 👋", gem: 30, vip: 2, color: "text-pink" },
            { name: "Rifat", img: seed(13), msg: "Nice to meet you all 😊", gem: 20, color: "text-cyan" },
            { name: "Nusrat", img: seed(48), msg: "Great to be here! ✨", gem: 15, color: "text-primary" },
          ].map((c, i) => (
            <ChatRow key={i} {...c} />
          ))}
        </section>

        {/* Lucky Draw floating card */}
        <div className="fixed bottom-24 right-4 z-20 w-28 rounded-2xl bg-gradient-to-b from-pink/40 to-primary/30 p-2.5 backdrop-blur-xl border border-pink/40 shadow-pink">
          <div className="grid place-items-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-gift shadow-glow">
              <Gift className="h-6 w-6 text-foreground" />
            </div>
            <div className="mt-1.5 text-[11px] font-bold">Lucky Draw</div>
            <div className="text-[10px] font-mono text-accent">23:59:59</div>
            <button className="mt-1.5 w-full rounded-full bg-primary py-1 text-[11px] font-semibold shadow-glow">
              Join Now
            </button>
          </div>
        </div>
      </div>

      {/* Bottom dock */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-card/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-end justify-between px-4 py-2.5">
          <ChatInput />
          <div className="flex items-end gap-1">
            <DockBtn icon={Mic} label="Mic" />
            <DockBtn icon={Gift} label="Gift" highlight />
            <DockBtn icon={Smile} label="Emoji" />
            <DockBtn icon={Music} label="Music" />
            <DockBtn icon={Gamepad2} label="Game" />
            <DockBtn icon={LayoutGrid} label="More" />
          </div>
        </div>
      </nav>
    </div>
  );
}

function HostSeat({ name, img, muted, crown, center }: { name: string; img: string; muted: boolean; crown?: boolean; center?: boolean }) {
  return (
    <div className="relative flex flex-col items-center">
      {crown && (
        <Crown className="absolute -top-7 h-8 w-8 text-accent drop-shadow-[0_0_8px_oklch(0.82_0.16_85)] -rotate-6" fill="currentColor" />
      )}
      <div className={`relative ${center ? "h-24 w-24" : "h-20 w-20"}`}>
        <div className="seat-ring absolute inset-0 rounded-full p-[3px]">
          <div className="h-full w-full rounded-full bg-background p-[2px]">
            <img src={img} alt={name} className="h-full w-full rounded-full object-cover" />
          </div>
        </div>
        <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 grid h-7 w-7 place-items-center rounded-full border-2 border-background ${muted ? "bg-muted" : "bg-primary shadow-glow pulse-ring"}`}>
          {muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
        </div>
      </div>
    </div>
  );
}

function Seat({ n, img, muted, speaking }: { n: number; img: string; muted: boolean; speaking: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-14 w-14">
        {speaking && <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-primary to-pink opacity-60 blur-md" />}
        <div className={`relative h-full w-full rounded-full p-[2px] ${speaking ? "ring-host" : "bg-border"}`}>
          <img src={img} alt={`seat ${n}`} className="h-full w-full rounded-full object-cover border border-background" />
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border border-background ${muted ? "bg-card" : "bg-primary shadow-glow"}`}>
          {muted ? <MicOff className="h-2.5 w-2.5" /> : <Mic className="h-2.5 w-2.5" />}
        </div>
      </div>
      <div className="mt-1.5 text-[11px] text-muted-foreground">{n}</div>
    </div>
  );
}

function ChatRow({ name, img, msg, gem, vip, color }: { name: string; img: string; msg: string; gem: number; vip?: number; color: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <img src={img} alt={name} className="h-8 w-8 rounded-full object-cover border border-border" />
      <div className="flex-1">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-semibold ${color}`}>{name}</span>
          <span className="flex items-center gap-0.5 rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] text-primary border border-primary/30">
            <Gem className="h-2.5 w-2.5" /> {gem}
          </span>
          {vip && (
            <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">VIP {vip}</span>
          )}
        </div>
        <div className="text-[13px] text-foreground/85">{msg}</div>
      </div>
    </div>
  );
}

function ChatInput() {
  return (
    <button className="flex h-10 flex-1 items-center justify-between rounded-full bg-input/60 px-4 text-xs text-muted-foreground border border-border mr-2 max-w-[40%]">
      Say something…
      <Smile className="h-4 w-4" />
    </button>
  );
}

function DockBtn({ icon: Icon, label, highlight }: { icon: React.ComponentType<{ className?: string }>; label: string; highlight?: boolean }) {
  return (
    <button className="flex flex-col items-center gap-0.5 px-1.5">
      <div className={`grid h-10 w-10 place-items-center rounded-full border ${highlight ? "bg-gift border-pink/60 shadow-pink" : "bg-card/80 border-border/70"}`}>
        <Icon className={`h-4.5 w-4.5 ${highlight ? "text-foreground" : "text-foreground/90"}`} />
      </div>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </button>
  );
}
