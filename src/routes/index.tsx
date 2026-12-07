import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Share2, Power, Trophy, Users, Mic, MicOff,
  Gift, Crown, Smile,
  X, Plus, ChevronRight, Coins, Armchair, Lock, Megaphone, LogIn,
} from "lucide-react";
import roomBgLion from "@/assets/room-bg-lion.gif.asset.json";
import trophyGold from "@/assets/trophy-gold.png.asset.json";
import { DEFAULT_ROOM_ID, useSeatSkin } from "@/lib/seat-skins";
import { useRoomConfig, ROOM_THEMES } from "@/lib/room-config";
import { RoomSettingDetailSheet } from "@/components/room-settings";
import { FamilyTag, useMyFamily } from "@/components/family-badge";
import { AnimatedGiftBox } from "@/components/gift-box";
import {
  dockIcons, NeonIconButton, useSoundOutput,
  EmojiLayer, EmojiSheet, InboxSheet, RoomChatSheet, MoreSheet, RoomSettingsSheet,
  type FloatEmoji,
} from "@/components/room-dock";
import { RoomMusicPlayer } from "@/components/room-music";
import { RoomVideoPlayer } from "@/components/room-video-player";
import { StylishName } from "@/components/stylish-name";
import { useNameStyles } from "@/lib/name-styles";
import { RoomMembersSheet, RoomMemberProfileSheet } from "@/components/room-members-panel";
import {
  STARTING_DEMO_COINS,
  addRoomReport,
  appendRoomMessage,
  claimMicSeat,
  createEmptyRoomSnapshot,
  getLocalRoomIdentity,
  getRoomTabId,
  heartbeatRoomMember,
  joinRoomMember,
  leaveRoomMember,
  readRoomSnapshot,
  releaseRoomMicSeat,
  sendRoomDirectMessage,
  sendRoomGift,
  setRoomMemberMic,
  subscribeRoomSnapshot,
  toggleRoomBlock,
  type RoomIdentity,
  type RoomMember,
  type RoomSnapshot,
} from "@/lib/room-session";
import { toast } from "sonner";



// ============ Live ping hook ============
function useLivePing() {
  const [ping, setPing] = useState<number>(28);
  useEffect(() => {
    let cancelled = false;
    const measure = async () => {
      const t0 = performance.now();
      try {
        await fetch(`${window.location.origin}/manifest.webmanifest?_=${Date.now()}`, {
          cache: "no-store",
          method: "HEAD",
        });
        const dt = Math.round(performance.now() - t0);
        if (!cancelled) setPing(Math.max(1, Math.min(999, dt)));
      } catch {
        if (!cancelled) setPing(999);
      }
    };
    measure();
    const id = setInterval(measure, 3000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);
  return ping;
}

function pingColor(ms: number) {
  if (ms < 80) return "text-emerald-300";
  if (ms < 200) return "text-amber-300";
  return "text-rose-400";
}

function SignalBars({ ping }: { ping: number }) {
  const level = ping < 60 ? 4 : ping < 120 ? 3 : ping < 250 ? 2 : 1;
  const color = pingColor(ping).replace("text-", "bg-");
  return (
    <span className="flex items-end gap-[2px] h-3">
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-sm transition-all ${i <= level ? color : "bg-white/20"}`}
          style={{ height: `${i * 25}%` }}
        />
      ))}
    </span>
  );
}

// ============ Event cards (rotate one after another) ============
const EVENT_CARDS = [
  { id: "lucky",   emoji: "🎁", title: "Lucky Draw",      sub: "Win epic gifts every hour",   meta: "23:59", grad: "from-fuchsia-600/30 via-purple-700/30 to-amber-500/20", border: "border-fuchsia-300/30", metaColor: "text-amber-200" },
  { id: "race",    emoji: "🏆", title: "Top Gifter Race", sub: "Climb the weekly leaderboard", meta: "2d 4h", grad: "from-amber-500/30 via-orange-600/30 to-rose-500/20",    border: "border-amber-300/30",  metaColor: "text-amber-100" },
  { id: "777",     emoji: "🎰", title: "Lucky 777",       sub: "Super Win up to 100,000",     meta: "LIVE",  grad: "from-rose-600/30 via-red-700/30 to-amber-500/20",       border: "border-rose-300/30",   metaColor: "text-rose-200" },
  { id: "daily",   emoji: "💎", title: "Daily Bonus",     sub: "Claim free gems every 24h",    meta: "Free", grad: "from-cyan-500/30 via-sky-700/30 to-fuchsia-500/20",    border: "border-cyan-300/30",   metaColor: "text-cyan-200" },
  { id: "agency",  emoji: "👑", title: "Agency Battle",   sub: "Crown the strongest squad",   meta: "S04",   grad: "from-violet-600/30 via-indigo-700/30 to-fuchsia-500/20", border: "border-violet-300/30", metaColor: "text-violet-200" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FT Meeting — Fun Together" },
      { name: "description", content: "Join the Fun Together live voice room and connect with the community." },
      { property: "og:title", content: "FT Meeting — Fun Together" },
      { property: "og:description", content: "Join the Fun Together live voice room and connect with the community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VoiceRoom,
});

// ============ Types ============
type Seat = {
  n: number; // 0 = owner; -1, -2 = supers; 1..20 = numbered seats
  role: "owner" | "super" | "seat";
  label: string; // display label under empty seat
  user?: RoomMember;
};

type GiftItem = {
  id: string;
  name: string;
  icon: string;
  price: number;
  tier: "common" | "rare" | "epic" | "legendary";
  category: "popular" | "luxury" | "vip" | "lucky";
};

// ============ Data ============
// Top row: Super | Owner | Super
// Bottom: 20 seats in 5 columns × 4 rows (numbered 1..20)
const SEATS: Seat[] = [
  { n: -1, role: "super", label: "Super" },
  { n: 0,  role: "owner", label: "Owner" },
  { n: -2, role: "super", label: "Super" },
  { n: 1,  role: "seat",  label: "1" },
  { n: 2,  role: "seat",  label: "2" },
  { n: 3,  role: "seat",  label: "3" },
  { n: 4,  role: "seat",  label: "4" },
  { n: 5,  role: "seat",  label: "5" },
  { n: 6,  role: "seat",  label: "6" },
  { n: 7,  role: "seat",  label: "7" },
  { n: 8,  role: "seat",  label: "8" },
  { n: 9,  role: "seat",  label: "9" },
  { n: 10, role: "seat",  label: "10" },
  { n: 11, role: "seat",  label: "11" },
  { n: 12, role: "seat",  label: "12" },
  { n: 13, role: "seat",  label: "13" },
  { n: 14, role: "seat",  label: "14" },
  { n: 15, role: "seat",  label: "15" },
  { n: 16, role: "seat",  label: "16" },
  { n: 17, role: "seat",  label: "17" },
  { n: 18, role: "seat",  label: "18" },
  { n: 19, role: "seat",  label: "19" },
  { n: 20, role: "seat",  label: "20" },
];

const GIFTS: GiftItem[] = [
  { id: "rose",    name: "Rose",        icon: "🌹", price: 10,     tier: "common",    category: "popular" },
  { id: "heart",   name: "Heart",       icon: "💖", price: 50,     tier: "common",    category: "popular" },
  { id: "kiss",    name: "Kiss",        icon: "💋", price: 99,     tier: "common",    category: "popular" },
  { id: "cake",    name: "Cake",        icon: "🎂", price: 199,    tier: "rare",      category: "popular" },
  { id: "ring",    name: "Diamond",     icon: "💍", price: 520,    tier: "rare",      category: "popular" },
  { id: "fire",    name: "Fire",        icon: "🔥", price: 88,     tier: "common",    category: "popular" },
  { id: "crown",   name: "Crown",       icon: "👑", price: 999,    tier: "epic",      category: "luxury" },
  { id: "yacht",   name: "Yacht",       icon: "🛥️", price: 1999,   tier: "epic",      category: "luxury" },
  { id: "ferrari", name: "Ferrari",     icon: "🏎️", price: 5200,   tier: "legendary", category: "luxury" },
  { id: "castle",  name: "Castle",      icon: "🏰", price: 13140,  tier: "legendary", category: "luxury" },
  { id: "rocket",  name: "Rocket",      icon: "🚀", price: 8800,   tier: "legendary", category: "luxury" },
  { id: "galaxy",  name: "Galaxy",      icon: "🌌", price: 19999,  tier: "legendary", category: "vip" },
  { id: "dragon",  name: "Dragon",      icon: "🐉", price: 25888,  tier: "legendary", category: "vip" },
  { id: "phoenix", name: "Phoenix",     icon: "🔮", price: 33333,  tier: "legendary", category: "vip" },
  { id: "clover",  name: "Lucky Clover",icon: "🍀", price: 66,     tier: "rare",      category: "lucky" },
  { id: "dice",    name: "Lucky Dice",  icon: "🎲", price: 188,    tier: "rare",      category: "lucky" },
  { id: "star",    name: "Lucky Star",  icon: "⭐", price: 520,    tier: "epic",      category: "lucky" },
  { id: "gem",     name: "Lucky Gem",   icon: "💎", price: 1314,   tier: "epic",      category: "lucky" },
];

const QUICK_QTY = [1, 10, 66, 188, 520, 1314];

const TIER_RING: Record<GiftItem["tier"], string> = {
  common:    "from-sky-400/40 to-sky-700/40 border-sky-300/50",
  rare:      "from-violet-400/50 to-fuchsia-700/50 border-violet-300/60",
  epic:      "from-amber-300/60 to-orange-600/60 border-amber-300/70",
  legendary: "from-rose-400/70 via-amber-300/70 to-fuchsia-500/70 border-amber-200",
};

// ============ Page ============
function VoiceRoom() {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftCat, setGiftCat] = useState<GiftItem["category"]>("popular");
  const [selectedGift, setSelectedGift] = useState<string>("rose");
  const [qty, setQty] = useState(1);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [sheet, setSheet] = useState<"emoji" | "inbox" | "chat" | "more" | "settings" | "members" | null>(null);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicMinimized, setMusicMinimized] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [settingDetail, setSettingDetail] = useState<string | null>(null);
  const { config: roomConfig } = useRoomConfig();
  const [emojis, setEmojis] = useState<FloatEmoji[]>([]);
  const [roomSnapshot, setRoomSnapshot] = useState<RoomSnapshot>(() => createEmptyRoomSnapshot());
  const [identity, setIdentity] = useState<RoomIdentity | null>(null);
  const [joined, setJoined] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const tabIdRef = useRef<string | null>(null);
  const joinedRef = useRef(false);
  const { soundOn, toggleSound } = useSoundOutput();
  const ping = useLivePing();
  const { data: myFamily } = useMyFamily();
  const roomId = String(DEFAULT_ROOM_ID);

  useEffect(() => {
    const localIdentity = getLocalRoomIdentity();
    const tabId = getRoomTabId();
    tabIdRef.current = tabId;
    setIdentity(localIdentity);
    joinedRef.current = true;
    setJoined(true);
    setRoomSnapshot(joinRoomMember(roomId, localIdentity, tabId));

    const sync = () => setRoomSnapshot(readRoomSnapshot(roomId));
    const unsubscribe = subscribeRoomSnapshot(roomId, sync);
    const heartbeat = window.setInterval(() => {
      if (!joinedRef.current) return;
      setRoomSnapshot(heartbeatRoomMember(roomId, localIdentity.id, tabId));
    }, 15_000);

    return () => {
      window.clearInterval(heartbeat);
      unsubscribe();
      if (joinedRef.current) {
        joinedRef.current = false;
        leaveRoomMember(roomId, localIdentity.id, tabId);
      }
    };
  }, [roomId]);

  const fireEmoji = (char: string) => {
    const id = Date.now() + Math.random();
    setEmojis((e) => [...e, { id, char, left: 15 + Math.random() * 70, dur: 2.6 + Math.random() }]);
    window.setTimeout(() => setEmojis((e) => e.filter((x) => x.id !== id)), 4200);
  };



  const myMember = identity ? roomSnapshot.members.find((member) => member.id === identity.id) ?? null : null;
  const mySeat = myMember?.seat ?? null;
  const muted = myMember?.micMuted ?? true;
  const roomSeats = SEATS
    .filter((seat) => seat.role !== "seat" || seat.n <= roomConfig.seatCount)
    .map((seat) => ({
      ...seat,
      user: roomSnapshot.members.find((member) => member.seat === seat.n),
    }));
  const occupiedSeats = roomSeats.filter((seat) => seat.user);
  const targetSeat = selectedSeat !== null ? roomSeats.find((s) => s.n === selectedSeat) ?? null : null;
  const visibleGifts = GIFTS.filter((g) => g.category === giftCat);
  const activeGift = GIFTS.find((g) => g.id === selectedGift);
  const totalCost = (activeGift?.price ?? 0) * qty;
  const coins = identity ? roomSnapshot.balances[identity.id] ?? STARTING_DEMO_COINS : STARTING_DEMO_COINS;
  const selectedMember = selectedMemberId
    ? roomSnapshot.members.find((member) => member.id === selectedMemberId) ?? null
    : null;

  const handleJoinRoom = () => {
    if (!identity || !tabIdRef.current) return;
    joinedRef.current = true;
    setJoined(true);
    setRoomSnapshot(joinRoomMember(roomId, identity, tabIdRef.current));
    toast.success("You joined the room");
  };

  const handleLeaveRoom = () => {
    if (!identity || !tabIdRef.current || !joinedRef.current) return;
    joinedRef.current = false;
    setJoined(false);
    setRoomSnapshot(leaveRoomMember(roomId, identity.id, tabIdRef.current));
    toast.success("You left the room");
  };

  const openGiftFor = (n?: number) => {
    if (typeof n === "number") setSelectedSeat(n);
    setGiftOpen(true);
  };

  const handleSeatClick = (n: number) => {
    setSelectedSeat(n);
    const seat = roomSeats.find((s) => s.n === n);
    if (!seat || seat.role !== "seat") return;
    if (seat.user && seat.user.id !== identity?.id) {
      setSelectedMemberId(seat.user.id);
      return;
    }
    if (!joined || !identity) {
      toast.error("Join the room before taking a seat");
      return;
    }
    if (mySeat === n) {
      setRoomSnapshot(releaseRoomMicSeat(roomId, identity.id));
    } else {
      const result = claimMicSeat(roomId, identity.id, n, n <= roomConfig.seatCount);
      setRoomSnapshot(result.snapshot);
      if (!result.accepted) toast.error("This seat is unavailable");
    }
  };

  const handleMicToggle = () => {
    if (!identity || mySeat === null || !joined) return;
    setRoomSnapshot(setRoomMemberMic(roomId, identity.id, !muted));
  };

  const handleChatSend = (message: { text?: string; image?: string }) => {
    if (!identity) return false;
    const result = appendRoomMessage(roomId, identity.id, {
      kind: message.image ? "image" : "text",
      ...(message.text ? { text: message.text } : {}),
      ...(message.image ? { imageUrl: message.image } : {}),
    });
    setRoomSnapshot(result.snapshot);
    if (!result.accepted) toast.error("Your message could not be sent");
    return result.accepted;
  };

  const handleSend = () => {
    if (!identity || !joined || !activeGift || !targetSeat?.user || totalCost > coins) return;
    const result = sendRoomGift(roomId, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      senderId: identity.id,
      receiverId: targetSeat.user.id,
      giftId: activeGift.id,
      giftName: activeGift.name,
      giftIcon: activeGift.icon,
      amount: totalCost,
    });
    setRoomSnapshot(result.snapshot);
    if (!result.accepted) {
      toast.error("Choose another member and check your balance");
      return;
    }
    setGiftOpen(false);
    toast.success(`${activeGift.name} sent`);
  };

  return (
    <div className="relative min-h-screen overflow-hidden font-body text-foreground">
      {/* Background — lion thunder GIF */}
      <div className="absolute inset-0">
        <img
          src={roomBgLion.url}
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
      </div>
      <div
        className="absolute inset-0 opacity-50 mix-blend-screen"
        style={{
          backgroundImage:
            (ROOM_THEMES.find((t) => t.id === roomConfig.theme) ?? ROOM_THEMES[0]).css,
        }}
      />



      <div className="relative mx-auto flex min-h-screen max-w-md flex-col px-3 pt-2 pb-28">
        {/* Header */}
        <header className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-2xl bg-black/35 backdrop-blur-md border border-amber-300/30 pl-1 pr-2.5 py-1">
            <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-amber-300 to-amber-600 text-[7px] font-black leading-tight text-black text-center shadow-gold">
              {roomConfig.photo ? (
                <img src={roomConfig.photo} alt="Room" className="h-full w-full object-cover" />
              ) : (
                <div>SHAKIL<br/>OFFICIAL</div>
              )}
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[12px] font-bold tracking-wide">
                <Crown className="h-3 w-3 text-amber-300" fill="currentColor" />
                <span className="max-w-[130px] truncate bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent">{roomConfig.name}</span>
                <span className="text-sky-300" title="Verified">✅</span>
                {roomConfig.locked
                  ? <Lock className="h-3 w-3 text-rose-300" />
                  : <Crown className="h-3 w-3 text-amber-300" fill="currentColor" />}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-white/80">
                <span>ID:10000000</span>
                <button
                  type="button"
                  aria-label={`View ${roomSnapshot.members.length} room members`}
                  onClick={() => setSheet("members")}
                  className="inline-flex items-center gap-1 rounded-full px-1 py-0.5 text-emerald-300 transition hover:bg-white/10"
                >
                  <Users className="h-2.5 w-2.5" />
                  <span className="font-semibold tabular-nums">{roomSnapshot.members.length}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <IconBtn label="Share room"><Share2 className="h-4 w-4" /></IconBtn>
            <IconBtn
              label={joined ? "Leave room" : "Join room"}
              onClick={joined ? handleLeaveRoom : handleJoinRoom}
            >
              {joined ? <Power className="h-4 w-4 text-rose-300" /> : <LogIn className="h-4 w-4 text-emerald-300" />}
            </IconBtn>
          </div>
        </header>

        {!joined && (
          <button
            type="button"
            onClick={handleJoinRoom}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-[12px] font-semibold text-cyan-100"
          >
            <LogIn className="h-4 w-4" /> Rejoin room
          </button>
        )}

        {/* Ranking menubar — premium trophy pill + live ping */}
        <div className="mt-2 flex items-center gap-1.5">
          <button
            onClick={() => setRankingOpen(true)}
            className="group relative flex items-center gap-0.5 rounded-full pl-0.5 pr-1.5 py-[1px] active:scale-95 transition-transform"
            style={{
              background: "linear-gradient(135deg, rgba(120,60,10,0.55), rgba(60,30,5,0.55))",
              border: "1px solid rgba(255,210,120,0.5)",
              boxShadow: "0 0 8px rgba(255,190,80,0.3), inset 0 0 6px rgba(255,220,140,0.12)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-amber-300/0 via-amber-200/25 to-amber-300/0 opacity-60 animate-pulse" />
            <span className="relative grid h-4 w-4 place-items-center">
              <img src={trophyGold.url} alt="" className="h-4 w-4 object-contain drop-shadow-[0_0_4px_rgba(255,200,80,0.9)]" />
            </span>
            <span className="relative text-[8px] font-black tracking-wide bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow">
              803M
            </span>
            <ChevronRight className="relative h-2.5 w-2.5 text-amber-200/80" />
          </button>
          <div className="flex items-center gap-1 rounded-full bg-black/45 border border-white/10 px-1.5 py-[1px] backdrop-blur-md">
            <SignalBars ping={ping} />
            <span className={`text-[9px] font-bold tabular-nums ${pingColor(ping)}`}>{ping}ms</span>
          </div>

          {/* Family shortcut badge — top right */}
          <div className="ml-auto min-w-0">
            <FamilyTag family={myFamily ?? null} />
          </div>
        </div>



        {videoOpen && (
          <div className="mt-3">
            <RoomVideoPlayer open={videoOpen} onClose={() => setVideoOpen(false)} />
          </div>
        )}

        {/* Top row: Super | Owner | Super */}
        <div className={`${videoOpen ? "mt-1 gap-1" : "mt-5 gap-3"} grid grid-cols-3 place-items-center`}>
          {[-1, 0, -2].map((n) => {
            const seat = roomSeats.find((s) => s.n === n);
            if (!seat) return null;
            return (
              <SeatSlot
                key={n}
                seat={seat}
                size={videoOpen ? "xs" : "md"}
                variant="purple"
                selected={selectedSeat === n}
                mine={mySeat === n}
                myMuted={muted}
                onSelect={() => handleSeatClick(n)}
                onGift={() => openGiftFor(n)}
              />
            );
          })}
        </div>

        {/* Bottom: 20 seats — 5 columns × 4 rows */}
        <div className={`grid place-items-center ${videoOpen ? "mt-2 grid-cols-5 gap-x-1 gap-y-1.5 rounded-xl border border-cyan-400/25 bg-gradient-to-b from-blue-950/50 to-slate-950/40 p-2 shadow-inner shadow-cyan-950/40" : "mt-4 grid-cols-5 gap-x-2 gap-y-3"}`}>
          {roomSeats.filter((seat) => seat.role === "seat").map((seat) => {
            return (
              <SeatSlot
                key={seat.n}
                seat={seat}
                size={videoOpen ? "xs" : "sm"}
                variant="blue"
                selected={selectedSeat === seat.n}
                mine={mySeat === seat.n}
                myMuted={muted}
                onSelect={() => handleSeatClick(seat.n)}
                onGift={() => openGiftFor(seat.n)}
              />
            );
          })}
        </div>

        {/* Message column (left) + event banner (right) — same row, like reference */}
        <div className="mt-3 flex items-start gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            {/* Room announcement */}
            {roomConfig.announcement && (
              <div className="flex items-start gap-1.5 rounded-xl border border-amber-300/20 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
                <Megaphone className="mt-[2px] h-3 w-3 shrink-0 text-amber-300" />
                <p className="text-[11px] leading-snug text-amber-100/90">{roomConfig.announcement}</p>
              </div>
            )}

            {/* System warning notice */}
            <div className="rounded-xl bg-black/45 backdrop-blur-md border border-cyan-400/15 px-2.5 py-1.5">
              <p className="text-[11px] leading-snug text-cyan-100/90">
                <span className="text-amber-300 font-semibold">Welcome To Fun Together</span>{" "}
                Please respect everyone in the room. No spam, abuse, harassment,{" "}
                <span className="text-cyan-300 font-semibold">fake information</span> or{" "}
                <span className="text-rose-300 font-semibold">illegal content</span>. Violations may result in action. Enjoy Fun Together responsibly.
              </p>
            </div>

            {/* Entry effect banner (animated) */}
            <div className="flex">
              <div className="relative inline-flex max-w-full overflow-hidden rounded-full bg-gradient-to-r from-fuchsia-600/40 via-amber-400/30 to-purple-700/40 border border-amber-300/40 px-3 py-1.5">
                <div className="relative flex min-w-0 items-center gap-2 text-[12px]">
                  <Crown className="h-4 w-4 shrink-0 text-amber-300" fill="currentColor" />
                  <span className="font-bold text-amber-100">VIP</span>
                  <span className="truncate text-white/95">Noor entered with</span>
                  <span className="font-bold text-rose-200">🐉</span>
                </div>
                <div className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 animate-[shimmer_2.5s_linear_infinite]" />
              </div>
            </div>


            {/* Chat / Notices */}
            {roomSnapshot.messages.length > 0 ? (
              roomSnapshot.messages.slice(-3).map((message) => (
                <ChatBubble
                  key={message.id}
                  level={message.level}
                  name={message.displayName}
                  color="text-cyan-200"
                  vip={roomSnapshot.members.find((member) => member.id === message.userId)?.badge === "VIP" || roomSnapshot.members.find((member) => member.id === message.userId)?.badge === "SVIP"}
                  msg={message.text ?? (message.imageUrl ? "Shared a photo" : "")}
                  {...(message.imageUrl ? { imageUrl: message.imageUrl } : {})}
                  onClick={() => setSelectedMemberId(message.userId)}
                />
              ))
            ) : (
              <>
                <ChatBubble level={24} name="Aria" color="text-pink" msg="Hi everyone 👋" />
                <ChatBubble level={17} name="Kairo" color="text-cyan" vip msg="Let's start the music 🎶" />
                <ChatBubble level={9} name="Noor" color="text-amber-200" msg="Thanks for the gift 💖" />
              </>
            )}
          </div>

          {/* Event banner column */}
          <div className="shrink-0">
            <EventCarousel />
          </div>
        </div>

      </div>

      {/* (floating right-side promos removed — moved below seats) */}

      {/* Bottom dock */}
      <nav className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/70 to-transparent pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-md items-center justify-between gap-1 px-2">
          {/* Not seated → pill composer; seated → neon chat icon */}
          {mySeat === null ? (
            <button
              onClick={() => setSheet("chat")}
              className="flex h-10 min-w-0 flex-1 items-center justify-between gap-1 rounded-full bg-white/[0.06] border border-white/10 pl-4 pr-2 text-[13px] text-white/55 backdrop-blur-md"
            >
              <span className="truncate">Say something...</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10">
                <Smile className="h-4 w-4 text-white/70" />
              </span>
            </button>
          ) : (
            <NeonIconButton src={dockIcons.iconChat.url} label="Room message" onClick={() => setSheet("chat")} />
          )}

          {/* Animated gift box */}
          <AnimatedGiftBox onClick={() => openGiftFor()} />

          {/* Emoji */}
          <NeonIconButton src={dockIcons.iconEmoji.url} label="Emoji" onClick={() => setSheet("emoji")} />

          {/* Private inbox */}
          <NeonIconButton src={dockIcons.iconInbox.url} label="Inbox" onClick={() => setSheet("inbox")} />

          {/* Mic mute/unmute — only visible when seated, placed beside speaker */}
          {mySeat !== null && (
              <NeonIconButton
              src={dockIcons.iconMic.url}
              label={muted ? "Unmute microphone" : "Mute microphone"}
              dim={muted}
                onClick={handleMicToggle}
            />
          )}

          {/* Speaker — toggles app sound output */}
          <NeonIconButton src={dockIcons.iconSpeaker.url} label={soundOn ? "Mute sound" : "Unmute sound"} dim={!soundOn} onClick={toggleSound} />

          {/* More menu */}
          <NeonIconButton src={dockIcons.iconMore.url} label="More" onClick={() => setSheet("more")} />
        </div>
      </nav>

      {/* Dock sheets + floating emojis */}
      <EmojiLayer items={emojis} />
      {sheet === "emoji" && <EmojiSheet onPick={(c) => { fireEmoji(c); }} onClose={() => setSheet(null)} />}
      {sheet === "inbox" && <InboxSheet onClose={() => setSheet(null)} />}
      {sheet === "chat" && (
        <RoomChatSheet
          onClose={() => setSheet(null)}
          onSend={handleChatSend}
        />
      )}
      {sheet === "members" && (
        <RoomMembersSheet
          members={roomSnapshot.members}
          onClose={() => setSheet(null)}
          onSelect={(memberId) => {
            setSelectedMemberId(memberId);
            setSheet(null);
          }}
        />
      )}
      {selectedMember && identity && (
        <RoomMemberProfileSheet
          member={selectedMember}
          isMe={selectedMember.id === identity.id}
          isBlocked={(roomSnapshot.blockedByUser[identity.id] ?? []).includes(selectedMember.id)}
          canMessage={selectedMember.id !== identity.id
            && !(roomSnapshot.blockedByUser[identity.id] ?? []).includes(selectedMember.id)
            && !(roomSnapshot.blockedByUser[selectedMember.id] ?? []).includes(identity.id)
            && selectedMember.directMessagePermission !== "closed"
            && (selectedMember.directMessagePermission !== "followers"
              || (roomSnapshot.followedByUser[selectedMember.id] ?? []).includes(identity.id))}
          onClose={() => setSelectedMemberId(null)}
          onCopyId={() => {
            void navigator.clipboard.writeText(selectedMember.publicId)
              .then(() => toast.success("User ID copied"))
              .catch(() => toast.error("Could not copy the user ID"));
          }}
          onToggleBlock={() => {
            setRoomSnapshot(toggleRoomBlock(roomId, identity.id, selectedMember.id));
            toast.success((roomSnapshot.blockedByUser[identity.id] ?? []).includes(selectedMember.id) ? "User unblocked" : "User blocked");
          }}
          onReport={(reason) => {
            const before = roomSnapshot.reports.length;
            const updated = addRoomReport(roomId, {
              reporterId: identity.id,
              targetId: selectedMember.id,
              reason: reason.trim(),
            });
            setRoomSnapshot(updated);
            const accepted = updated.reports.length > before;
            if (accepted) toast.success("Report submitted");
            return accepted;
          }}
          onSendMessage={(text) => {
            const result = sendRoomDirectMessage(roomId, identity.id, selectedMember.id, text);
            setRoomSnapshot(result.snapshot);
            if (result.accepted) toast.success("Private message sent");
            else toast.error("Private message could not be sent");
            return result.accepted;
          }}
          onLeaveSeat={() => {
            setRoomSnapshot(releaseRoomMicSeat(roomId, identity.id));
            setSelectedMemberId(null);
          }}
        />
      )}
      <RoomMusicPlayer
        open={musicOpen}
        minimized={musicMinimized}
        onMinimize={() => { setMusicOpen(false); setMusicMinimized(true); }}
        onRestore={() => { setMusicMinimized(false); setMusicOpen(true); }}
        onClose={() => { setMusicOpen(false); setMusicMinimized(false); }}
      />
      {sheet === "more" && (
        <MoreSheet
          onClose={() => setSheet(null)}
          onAction={(id) => {
            if (id === "settings") setSheet("settings");
            if (id === "music") { setMusicMinimized(false); setMusicOpen(true); }
            if (id === "youtube") setVideoOpen(true);
          }}
        />
      )}
      {sheet === "settings" && (
        <RoomSettingsSheet
          onClose={() => setSheet(null)}
          onAction={(id) => setSettingDetail(id)}
        />
      )}
      {settingDetail && (
        <RoomSettingDetailSheet
          id={settingDetail}
          onBack={() => setSettingDetail(null)}
          onClose={() => { setSettingDetail(null); setSheet(null); }}
        />
      )}



      {/* ============ Gift Sheet ============ */}
      {giftOpen && (
        <GiftSheet
          onClose={() => setGiftOpen(false)}
          seats={occupiedSeats}
          selectedSeat={selectedSeat}
          onSelectSeat={setSelectedSeat}
          targetSeat={targetSeat}
          category={giftCat}
          onCategory={setGiftCat}
          gifts={visibleGifts}
          selectedGift={selectedGift}
          onSelectGift={setSelectedGift}
          qty={qty}
          onQty={setQty}
          coins={coins}
          totalCost={totalCost}
          onSend={handleSend}
        />
      )}

      {rankingOpen && <RankingModal onClose={() => setRankingOpen(false)} />}
    </div>
  );
}

// ============ Seat Slot ============
function SeatSlot({
  seat, size = "md", variant = "blue", selected, onSelect, mine = false, myMuted = true,
}: {
  seat: Seat;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "purple" | "blue";
  selected: boolean;
  onSelect: () => void;
  onGift: () => void;
  mine?: boolean;
  myMuted?: boolean;
}) {
  const dim =
    size === "lg" ? "h-20 w-20" :
    size === "sm" ? "h-14 w-14" :
    size === "xs" ? "h-10 w-10" :
                    "h-[72px] w-[72px]";
  const speaking = seat.user?.speaking;
  const small = size === "sm" || size === "xs";
  const { enabled: skinOn, skin } = useSeatSkin(DEFAULT_ROOM_ID);
  const { styleFor } = useNameStyles();
  const isTop = variant === "purple";
  const throneSrc = skinOn ? (isTop ? skin.top : skin.normal) : undefined;
  const throneCss = skinOn ? (isTop ? skin.topCss : skin.normalCss) : undefined;

  return (
    <div className="flex flex-col items-center gap-1">
      <button onClick={onSelect} className="relative group">
        {speaking && !seat.user && (
          <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
        )}
        {!seat.user && !mine ? (
          <div className={`relative ${dim} grid place-items-center transition-transform group-hover:scale-105`}>
            {throneSrc ? (
              <img
                src={throneSrc}
                alt={`${skin.name} seat`}
                className="h-full w-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] select-none"
                draggable={false}
              />
            ) : throneCss ? (
              <span
                className="h-[86%] w-[86%] rounded-full ring-1 ring-inset ring-white/25 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.8)]"
                style={{ backgroundImage: throneCss }}
              />
            ) : (
              <span className="grid h-[86%] w-[86%] place-items-center rounded-full bg-white/10 backdrop-blur-md ring-1 ring-inset ring-white/15">
                <Armchair className={`${small ? "h-4 w-4" : "h-5 w-5"} text-white/45 blur-[0.6px]`} />
              </span>
            )}
          </div>
        ) : (
          <div className={`relative ${dim} rounded-full overflow-hidden bg-gradient-to-br from-fuchsia-400 to-purple-700 grid place-items-center text-white font-bold transition-transform group-hover:scale-105`}>
            <span className={small ? "text-[14px]" : "text-[18px]"}>{mine ? "Y" : seat.user?.displayName[0]}</span>
          </div>
        )}
        {seat.user && (
          <div
            className={`absolute -bottom-0 -right-0 grid ${
              small ? "h-3.5 w-3.5" : "h-4 w-4"
            } place-items-center rounded-full ${
              seat.user.micMuted ? "bg-muted" : "bg-emerald-500"
            }`}
          >
            {seat.user.micMuted ? <MicOff className="h-2 w-2" /> : <Mic className="h-2 w-2" />}
          </div>
        )}
      </button>



      {seat.user ? (
        <div className={`flex items-center gap-1 ${small ? "text-[9px]" : "text-[11px]"} font-medium text-white/95 drop-shadow leading-tight`}>
          <span className={`truncate ${size === "xs" ? "max-w-[34px]" : small ? "max-w-[44px]" : "max-w-[60px]"}`}><StylishName name={seat.user.displayName} styleId={styleFor(seat.user.displayName)} /></span>
        </div>
      ) : mine ? (
        <div className={`${small ? "text-[9px]" : "text-[11px]"} font-semibold text-emerald-200 drop-shadow leading-tight`}>You</div>
      ) : null}
    </div>
  );
}


// ============ Ranking Modal ============
type RankPeriod = "daily" | "weekly" | "monthly";
const RANK_DATA: Record<RankPeriod, { name: string; coins: number; avatar: string }[]> = {
  daily: [
    { name: "Aria",    coins: 128_400, avatar: "A" },
    { name: "Kairo",   coins:  94_220, avatar: "K" },
    { name: "Noor",    coins:  72_980, avatar: "N" },
    { name: "Lina",    coins:  48_510, avatar: "L" },
    { name: "Tara",    coins:  31_200, avatar: "T" },
    { name: "Shakil",  coins:  22_140, avatar: "S" },
    { name: "Rex",     coins:  18_900, avatar: "R" },
    { name: "Mira",    coins:  12_640, avatar: "M" },
  ],
  weekly: [
    { name: "Kairo",   coins: 812_300, avatar: "K" },
    { name: "Aria",    coins: 744_120, avatar: "A" },
    { name: "Shakil",  coins: 612_980, avatar: "S" },
    { name: "Noor",    coins: 488_510, avatar: "N" },
    { name: "Lina",    coins: 331_200, avatar: "L" },
    { name: "Tara",    coins: 222_140, avatar: "T" },
    { name: "Mira",    coins: 188_900, avatar: "M" },
    { name: "Rex",     coins: 122_640, avatar: "R" },
  ],
  monthly: [
    { name: "Shakil",  coins: 3_812_300, avatar: "S" },
    { name: "Aria",    coins: 2_744_120, avatar: "A" },
    { name: "Kairo",   coins: 2_612_980, avatar: "K" },
    { name: "Noor",    coins: 1_988_510, avatar: "N" },
    { name: "Mira",    coins: 1_331_200, avatar: "M" },
    { name: "Tara",    coins:   922_140, avatar: "T" },
    { name: "Lina",    coins:   788_900, avatar: "L" },
    { name: "Rex",     coins:   422_640, avatar: "R" },
  ],
};

function RankingModal({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<RankPeriod>("daily");
  const list = RANK_DATA[period];
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const fmt = (n: number) => n.toLocaleString();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border-t border-amber-300/30 bg-gradient-to-b from-[oklch(0.18_0.08_300)] via-[oklch(0.12_0.06_290)] to-[oklch(0.08_0.04_280)] max-h-[85vh] overflow-hidden flex flex-col"
      >
        {/* header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" fill="currentColor" />
            <span className="font-bold text-white">Coin Ranking</span>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-white/10 border border-white/10">
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* tabs */}
        <div className="mx-4 mt-1 grid grid-cols-3 gap-1 rounded-full bg-black/40 border border-white/10 p-1">
          {(["daily", "weekly", "monthly"] as RankPeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-full py-1.5 text-[12px] font-bold capitalize transition-all ${
                period === p
                  ? "bg-gradient-to-r from-amber-400 to-amber-600 text-black shadow-[0_2px_10px_oklch(0.7_0.15_70/0.5)]"
                  : "text-white/70"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* top 3 podium */}
        <div className="mt-4 flex items-end justify-center gap-3 px-4">
          {[1, 0, 2].map((idx) => {
            const u = top3[idx];
            if (!u) return <div key={idx} className="w-20" />;
            const rank = idx + 1;
            const isFirst = rank === 1;
            const ring = rank === 1 ? "from-amber-300 to-amber-600" : rank === 2 ? "from-slate-200 to-slate-500" : "from-orange-300 to-orange-600";
            return (
              <div key={idx} className="flex flex-col items-center">
                <div className={`relative ${isFirst ? "h-16 w-16" : "h-12 w-12"}`}>
                  <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${ring} p-[2px]`}>
                    <div className="h-full w-full rounded-full bg-gradient-to-br from-fuchsia-400 to-purple-700 grid place-items-center font-bold text-white">
                      {u.avatar}
                    </div>
                  </div>
                  {isFirst && <Crown className="absolute -top-4 left-1/2 -translate-x-1/2 h-5 w-5 text-amber-300" fill="currentColor" />}
                  <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 grid h-5 w-5 place-items-center rounded-full text-[10px] font-black bg-gradient-to-br ${ring} text-black border border-white/30`}>
                    {rank}
                  </div>
                </div>
                <div className="mt-2 text-[11px] font-semibold text-white truncate max-w-[72px]">{u.name}</div>
                <div className="flex items-center gap-0.5 text-[10px] text-amber-300 font-bold">
                  <Coins className="h-2.5 w-2.5" />
                  {fmt(u.coins)}
                </div>
              </div>
            );
          })}
        </div>

        {/* list */}
        <div className="mt-4 flex-1 overflow-y-auto px-3 pb-6 space-y-1.5">
          {rest.map((u, i) => (
            <div key={u.name} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <span className="w-6 text-center text-[12px] font-bold text-white/60">{i + 4}</span>
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-fuchsia-400 to-purple-700 grid place-items-center text-white font-bold text-[14px]">
                {u.avatar}
              </div>
              <span className="flex-1 text-[13px] font-medium text-white truncate">{u.name}</span>
              <div className="flex items-center gap-1 text-[12px] font-bold text-amber-300">
                <Coins className="h-3 w-3" />
                {fmt(u.coins)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white/90"
    >
      {children}
    </button>
  );
}

// ============ Swipeable box-banner carousel ============
function EventCarousel() {
  const [i, setI] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Auto advance
  useEffect(() => {
    const t = setInterval(() => {
      setI((p) => {
        const next = (p + 1) % EVENT_CARDS.length;
        scrollerRef.current?.scrollTo({ left: next * scrollerRef.current.clientWidth, behavior: "smooth" });
        return next;
      });
    }, 4000);
    return () => clearInterval(t);
  }, []);

  // Track manual scroll
  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== i) setI(idx);
  };

  return (
    <div className="w-[88px]">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none gap-2 scroll-smooth rounded-xl"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {EVENT_CARDS.map((c) => (
          <div
            key={c.id}
            className={`snap-center shrink-0 w-[88px] h-[88px] relative overflow-hidden rounded-xl bg-gradient-to-br ${c.grad} border ${c.border} backdrop-blur-md`}
          >
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_25%,white,transparent_55%)]" />
            <div className="relative flex h-full flex-col items-center justify-center gap-0.5 p-1.5">
              <div className="text-[26px] leading-none drop-shadow">{c.emoji}</div>
              <div className="text-[9px] font-black text-white text-center leading-tight line-clamp-2">{c.title}</div>
              <div className={`rounded-full bg-black/45 border border-white/20 px-1.5 py-px text-[8px] font-mono font-bold ${c.metaColor}`}>{c.meta}</div>
            </div>
            <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-12 animate-[shimmer_3.5s_linear_infinite]" />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-center gap-0.5">
        {EVENT_CARDS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              scrollerRef.current?.scrollTo({ left: idx * (scrollerRef.current?.clientWidth ?? 0), behavior: "smooth" });
              setI(idx);
            }}
            className={`h-1 rounded-full transition-all ${idx === i ? "w-2.5 bg-amber-300" : "w-1 bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}

function ChatBubble({ name, msg, level: _level, color, vip, imageUrl, onClick }: {
  name: string;
  msg: string;
  level: number;
  color: string;
  vip?: boolean;
  imageUrl?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px]">
        {vip && <span className="rounded bg-gradient-to-r from-amber-300 to-orange-500 px-1 py-0.5 text-[9px] font-black text-black">VIP</span>}
        <span className={`font-bold ${color}`}>{name}:</span>
        <span className="min-w-0 break-words text-white/90">{msg}</span>
      </div>
      {imageUrl && <img src={imageUrl} alt={`Photo shared by ${name}`} className="mt-2 max-h-32 max-w-full rounded-lg object-cover" />}
    </>
  );

  return (
    <div className="flex">
      {onClick ? (
        <button type="button" onClick={onClick} className="inline-flex max-w-full flex-col rounded-2xl border border-white/10 bg-black/35 px-2.5 py-1.5 text-left backdrop-blur-md">
          {content}
        </button>
      ) : (
        <div className="inline-flex max-w-full flex-col rounded-2xl border border-white/10 bg-black/35 px-2.5 py-1.5">
          {content}
        </div>
      )}
    </div>
  );
}


// ============ Gift Sheet ============
function GiftSheet({
  onClose, seats, selectedSeat, onSelectSeat, targetSeat,
  category, onCategory, gifts, selectedGift, onSelectGift,
  qty, onQty, coins, totalCost, onSend,
}: {
  onClose: () => void;
  seats: Seat[];
  selectedSeat: number | null;
  onSelectSeat: (n: number) => void;
  targetSeat: Seat | null;
  category: GiftItem["category"];
  onCategory: (c: GiftItem["category"]) => void;
  gifts: GiftItem[];
  selectedGift: string;
  onSelectGift: (id: string) => void;
  qty: number;
  onQty: (q: number) => void;
  coins: number;
  totalCost: number;
  onSend: () => void;
}) {
  const cats: { id: GiftItem["category"]; label: string }[] = [
    { id: "popular", label: "Popular" },
    { id: "luxury",  label: "Luxury" },
    { id: "vip",     label: "VIP" },
    { id: "lucky",   label: "Lucky" },
  ];
  const enough = coins >= totalCost && targetSeat !== null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        aria-label="Close"
      />
      <div className="relative w-full max-w-md rounded-t-3xl bg-gradient-to-b from-[oklch(0.22_0.08_300)] to-[oklch(0.12_0.05_290)] border-t border-x border-amber-300/30 shadow-[0_-10px_40px_oklch(0.6_0.2_320/0.4)] animate-scale-in">
        {/* Handle */}
        <div className="flex justify-center pt-2">
          <div className="h-1 w-12 rounded-full bg-white/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-2 pb-3">
          <div className="text-[14px] font-bold text-white">Send Gift</div>
          <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-full bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Recipient strip */}
        <div className="px-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-white/60 mb-1.5">To</div>
          <div className="flex gap-1.5 overflow-x-auto pb-1.5 -mx-1 px-1 scrollbar-none">
            <button className="shrink-0 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/80">
              All
            </button>
            {seats.map((s) => {
              const active = selectedSeat === s.n;
              return (
                <button
                  key={s.n}
                  onClick={() => onSelectSeat(s.n)}
                  className={`shrink-0 flex items-center gap-1.5 rounded-full px-1 py-0.5 border ${
                    active
                      ? "bg-gradient-to-r from-amber-300/30 to-fuchsia-500/30 border-amber-300"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-fuchsia-400 to-purple-700 text-[10px] font-bold">
                    {s.user!.displayName[0]}
                  </div>
                  <span className="pr-2 text-[11px] font-medium text-white/90">{s.user!.displayName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category tabs */}
        <div className="mt-2 flex items-center gap-1 px-4">
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => onCategory(c.id)}
              className={`relative px-3 py-1.5 text-[12px] font-semibold transition ${
                category === c.id ? "text-amber-200" : "text-white/55"
              }`}
            >
              {c.label}
              {category === c.id && (
                <span className="absolute left-1/2 -bottom-0.5 h-0.5 w-6 -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-300 to-rose-400" />
              )}
            </button>
          ))}
        </div>

        {/* Gift grid */}
        <div className="mt-1 grid grid-cols-4 gap-2 px-3 pb-2 max-h-[260px] overflow-y-auto">
          {gifts.map((g) => {
            const active = selectedGift === g.id;
            return (
              <button
                key={g.id}
                onClick={() => onSelectGift(g.id)}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl p-2 border transition ${
                  active
                    ? `bg-gradient-to-br ${TIER_RING[g.tier]} scale-[1.02] shadow-[0_0_16px_oklch(0.75_0.2_60/0.4)]`
                    : "bg-white/5 border-white/10"
                }`}
              >
                {g.tier === "legendary" && (
                  <span className="absolute -top-1 -right-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 px-1 py-0.5 text-[8px] font-black text-white border border-white/40">
                    SSR
                  </span>
                )}
                <div className="text-[28px] leading-none drop-shadow-[0_2px_8px_oklch(0.7_0.18_60/0.6)]">{g.icon}</div>
                <div className="text-[10px] font-semibold text-white/90 truncate w-full text-center">{g.name}</div>
                <div className="flex items-center gap-0.5 text-[10px] font-bold text-amber-200">
                  <Coins className="h-2.5 w-2.5" />
                  {g.price >= 1000 ? `${(g.price / 1000).toFixed(g.price % 1000 === 0 ? 0 : 1)}K` : g.price}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quantity selector */}
        <div className="px-4 pt-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_QTY.map((q) => (
              <button
                key={q}
                onClick={() => onQty(q)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                  qty === q
                    ? "bg-gradient-to-r from-amber-300 to-rose-400 text-black border-amber-200"
                    : "bg-white/5 text-white/80 border-white/10"
                }`}
              >
                ×{q}
              </button>
            ))}
          </div>
        </div>

        {/* Footer: balance + send */}
        <div className="mt-2 flex items-center gap-2 px-4 pb-5 pt-3 border-t border-white/10 bg-black/30">
          <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 border border-white/10">
            <Coins className="h-3.5 w-3.5 text-amber-300" />
            <span className="text-[12px] font-bold text-amber-100">{coins.toLocaleString()}</span>
            <button className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-black">
              <Plus className="h-3 w-3" strokeWidth={3} />
            </button>
          </div>
          <button
            disabled={!enough}
            onClick={onSend}
            className={`ml-auto flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-black transition ${
              enough
                ? "bg-gradient-to-r from-amber-300 via-rose-400 to-fuchsia-500 text-white shadow-[0_0_20px_oklch(0.7_0.22_350/0.6)] hover:scale-105"
                : "bg-white/10 text-white/40 cursor-not-allowed"
            }`}
          >
            <Gift className="h-4 w-4" />
            Send
            <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px]">{totalCost.toLocaleString()}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
