import { createFileRoute } from "@tanstack/react-router";
import {
  ChevronLeft, Share2, MoreHorizontal, Users, Flame, Gem,
  Mic, MicOff, Crown, Gift, Smile, Music, Gamepad2, Plus,
  Megaphone, ChevronRight, Heart,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: VoiceRoom,
});

const seed = (i: number) => `https://i.pravatar.cc/150?img=${i}`;

type SeatData = {
  n: number;
  role: "super-left" | "owner" | "super-right" | "audience";
  user?: { name: string; img: string; muted: boolean; speaking?: boolean };
};

function VoiceRoom() {
  // 3 top seats
  const topSeats: SeatData[] = [
    { n: 1, role: "super-left", user: { name: "Aria", img: seed(47), muted: false, speaking: true } },
    { n: 2, role: "owner", user: { name: "Kairo", img: seed(12), muted: false, speaking: true } },
    { n: 3, role: "super-right", user: { name: "Lina", img: seed(45), muted: true } },
  ];

  // 20 audience seats (5 x 4)
  const audience: SeatData[] = Array.from({ length: 20 }, (_, i) => {
    const occupied = [0, 1, 3, 4, 6, 9, 11, 14, 17].includes(i);
    return {
      n: i + 4,
      role: "audience" as const,
      user: occupied
        ? {
            name: `U${i + 4}`,
            img: seed(((i * 5 + 13) % 70) + 1),
            muted: i % 2 === 0,
            speaking: i === 3 || i === 11,
          }
        : undefined,
    };
  });

  return (
    <div className="min-h-screen bg-room font-body text-foreground">
      {/* ambient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute top-40 -right-10 h-72 w-72 rounded-full bg-pink/20 blur-3xl" />
        <div className="absolute bottom-20 left-0 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-md px-3 pb-32 pt-3">
        {/* Header */}
        <header className="flex items-center gap-2">
          <button className="grid h-9 w-9 place-items-center rounded-full bg-card/70 backdrop-blur-md border border-border/60">
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 rounded-full bg-card/60 backdrop-blur-md border border-border/60 pl-1 pr-3 py-1">
            <img src={seed(12)} alt="room" className="h-7 w-7 rounded-full object-cover" />
            <div className="leading-tight">
              <div className="text-[13px] font-semibold">FT Meeting Room</div>
              <div className="text-[10px] text-muted-foreground">ID: 20240520</div>
            </div>
            <button className="ml-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground shadow-glow">
              + Follow
            </button>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-full bg-card/60 backdrop-blur-md border border-border/60 px-2 py-1">
              <Users className="h-3 w-3 text-cyan" />
              <span className="text-[11px] font-semibold">128</span>
            </div>
            <button className="grid h-8 w-8 place-items-center rounded-full bg-card/60 backdrop-blur-md border border-border/60">
              <Share2 className="h-3.5 w-3.5" />
            </button>
            <button className="grid h-8 w-8 place-items-center rounded-full bg-card/60 backdrop-blur-md border border-border/60">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        {/* Stats strip */}
        <div className="mt-3 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-card/60 backdrop-blur-md px-2.5 py-1 border border-border/60">
            <Flame className="h-3 w-3 text-destructive" />
            <span className="text-[11px] font-semibold">22.8K</span>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-card/60 backdrop-blur-md px-2.5 py-1 border border-border/60">
            <Gem className="h-3 w-3 text-accent" />
            <span className="text-[11px] font-semibold">3.2M</span>
          </div>
          <button className="ml-auto flex items-center gap-1 rounded-full bg-card/60 backdrop-blur-md px-2.5 py-1 border border-border/60 text-[11px]">
            Room Notice <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Top row: 3 seats — Super | Owner | Super */}
        <section className="mt-6 grid grid-cols-3 gap-3 place-items-center">
          {topSeats.map((s) => (
            <SeatCell key={s.n} seat={s} />
          ))}
        </section>

        {/* Audience: 5 x 4 = 20 seats */}
        <section className="mt-6 grid grid-cols-5 gap-y-5 gap-x-2 place-items-center">
          {audience.map((s) => (
            <SeatCell key={s.n} seat={s} />
          ))}
        </section>

        {/* Welcome banner */}
        <div className="mt-6 relative overflow-hidden rounded-2xl bg-notice border border-accent/30 px-3 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/20 border border-accent/40">
              <Megaphone className="h-3.5 w-3.5 text-accent" />
            </div>
            <p className="text-[12px] text-foreground/90">
              Welcome to <span className="font-semibold text-accent">Fun Together</span>! Please be respectful to all users.
            </p>
          </div>
        </div>

        {/* Chat */}
        <section className="mt-4 space-y-2.5">
          <ChatRow name="Mahiya" img={seed(20)} msg="Hi everyone! 👋" level={30} vip color="text-pink" />
          <ChatRow name="Rifat" img={seed(13)} msg="Nice to meet you all 😊" level={20} color="text-cyan" />
          <ChatRow name="Nusrat" img={seed(48)} msg="Great to be here! ✨" level={15} color="text-primary" />
        </section>
      </div>

      {/* Lucky Draw floating */}
      <div className="fixed bottom-24 right-3 z-20 w-24 rounded-2xl bg-gradient-to-b from-pink/40 to-primary/30 p-2 backdrop-blur-xl border border-pink/40 shadow-pink">
        <div className="grid place-items-center">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gift shadow-glow">
            <Gift className="h-5 w-5 text-foreground" />
          </div>
          <div className="mt-1 text-[10px] font-bold">Lucky Draw</div>
          <div className="text-[9px] font-mono text-accent">23:59:59</div>
        </div>
      </div>

      {/* Bottom dock */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center gap-2 px-3 py-2">
          <button className="flex h-9 flex-1 items-center justify-between rounded-full bg-input/60 px-3 text-[11px] text-muted-foreground border border-border">
            Say something…
            <Smile className="h-3.5 w-3.5" />
          </button>
          <DockBtn icon={Mic} />
          <DockBtn icon={Heart} />
          <DockBtn icon={Gift} highlight />
          <DockBtn icon={Music} />
          <DockBtn icon={Gamepad2} />
          <DockBtn icon={Plus} />
        </div>
      </nav>
    </div>
  );
}

function SeatCell({ seat }: { seat: SeatData }) {
  const { n, role, user } = seat;
  const isOwner = role === "owner";
  const isSuper = role === "super-left" || role === "super-right";

  const labelText =
    role === "owner" ? "Owner" :
    role === "super-left" || role === "super-right" ? "Super" :
    `${n}`;

  const ringClass = user?.speaking
    ? "ring-host"
    : isOwner
    ? "bg-gradient-to-br from-accent to-pink"
    : isSuper
    ? "bg-gradient-to-br from-primary to-cyan"
    : "bg-border";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative h-14 w-14">
        {isOwner && (
          <Crown
            className="absolute -top-4 left-1/2 -translate-x-1/2 h-4 w-4 text-accent drop-shadow-[0_0_6px_oklch(0.82_0.16_85)]"
            fill="currentColor"
          />
        )}
        {user?.speaking && (
          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-primary to-pink opacity-50 blur-md" />
        )}
        <div className={`relative h-full w-full rounded-full p-[2px] ${ringClass}`}>
          {user ? (
            <img
              src={user.img}
              alt={user.name}
              className="h-full w-full rounded-full object-cover border border-background"
            />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-full bg-card/60 border border-dashed border-border">
              <Plus className="h-4 w-4 text-muted-foreground" />
            </div>
          )}
        </div>

        {user && (
          <div
            className={`absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-background ${
              user.muted ? "bg-muted" : "bg-primary shadow-glow"
            }`}
          >
            {user.muted ? <MicOff className="h-2.5 w-2.5" /> : <Mic className="h-2.5 w-2.5" />}
          </div>
        )}
      </div>

      <div
        className={`text-[10px] leading-none truncate max-w-[60px] text-center ${
          isOwner ? "text-accent font-semibold" : isSuper ? "text-primary font-semibold" : "text-muted-foreground"
        }`}
      >
        {user?.name ?? labelText}
      </div>
      {(isOwner || isSuper) && (
        <div className="text-[9px] -mt-1 uppercase tracking-wider text-muted-foreground/80">
          {labelText}
        </div>
      )}
    </div>
  );
}

function ChatRow({
  name, img, msg, level, vip, color,
}: { name: string; img: string; msg: string; level: number; vip?: boolean; color: string }) {
  return (
    <div className="flex items-start gap-2">
      <img src={img} alt={name} className="h-7 w-7 rounded-full object-cover border border-border" />
      <div className="flex-1">
        <div className="flex items-center gap-1.5">
          <span className="rounded bg-primary/20 px-1.5 py-0.5 text-[9px] text-primary border border-primary/30">Lv.{level}</span>
          {vip && <span className="rounded bg-gold px-1.5 py-0.5 text-[9px] font-bold text-accent-foreground">VIP</span>}
          <span className={`text-[12px] font-semibold ${color}`}>{name}</span>
        </div>
        <div className="text-[12px] text-foreground/85">{msg}</div>
      </div>
    </div>
  );
}

function DockBtn({ icon: Icon, highlight }: { icon: React.ComponentType<{ className?: string }>; highlight?: boolean }) {
  return (
    <button
      className={`grid h-9 w-9 place-items-center rounded-full border ${
        highlight ? "bg-gift border-pink/60 shadow-pink" : "bg-card/80 border-border/70"
      }`}
    >
      <Icon className="h-4 w-4 text-foreground/90" />
    </button>
  );
}
