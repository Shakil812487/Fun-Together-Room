import { useEffect, useRef, useState } from "react";
import { X, Image as ImageIcon, Send, ChevronLeft } from "lucide-react";
import iconMic from "@/assets/icon-mic.png.asset.json";
import iconSpeaker from "@/assets/icon-speaker.png.asset.json";
import iconEmoji from "@/assets/icon-emoji.png.asset.json";
import iconInbox from "@/assets/icon-inbox.png.asset.json";
import iconChat from "@/assets/icon-chat.png.asset.json";
import iconMoreImg from "@/assets/icon-more.png";

const iconMore = { url: iconMoreImg };
export const dockIcons = { iconMic, iconSpeaker, iconEmoji, iconInbox, iconChat, iconMore };

/* ---------- Neon icon button ---------- */
export function NeonIconButton({
  src, label, onClick, dim = false, size = 44,
}: { src: string; label: string; onClick?: () => void; dim?: boolean; size?: number }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="shrink-0 active:scale-90 transition-transform"
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt=""
        className={`h-full w-full object-contain transition-all ${dim ? "opacity-35 grayscale" : "opacity-100"}`}
        draggable={false}
      />
    </button>
  );
}

/* ---------- App-wide sound output control ---------- */
export function useSoundOutput() {
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("audio,video").forEach((el) => {
        (el as HTMLMediaElement).muted = !soundOn;
      });
      const ctx = (window as unknown as { __roomAudioCtx?: { destination?: unknown } }).__roomAudioCtx;
      void ctx;
    };
    apply();
    const id = window.setInterval(apply, 1000);
    return () => window.clearInterval(id);
  }, [soundOn]);
  return { soundOn, toggleSound: () => setSoundOn((s) => !s) };
}

/* ---------- Floating animated emojis ---------- */
export type FloatEmoji = { id: number; char: string; left: number; dur: number };

export function EmojiLayer({ items }: { items: FloatEmoji[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {items.map((e) => (
        <span
          key={e.id}
          className="absolute bottom-24 text-4xl will-change-transform"
          style={{
            left: `${e.left}%`,
            animation: `emoji-rise ${e.dur}s cubic-bezier(0.22,0.9,0.36,1) forwards`,
          }}
        >
          {e.char}
        </span>
      ))}
    </div>
  );
}

const EMOJIS = ["😀","😂","😍","🥰","😎","🤩","😭","😡","👍","👏","🔥","💖","🎉","🌹","🍻","💎","🐉","⚡","🎁","💃","🕺","🙏","😴","🤝"];

export function EmojiSheet({ onPick, onClose }: { onPick: (c: string) => void; onClose: () => void }) {
  return (
    <Sheet title="Emoji" onClose={onClose}>
      <div className="grid grid-cols-6 gap-2 pb-2">
        {EMOJIS.map((c) => (
          <button
            key={c}
            onClick={() => onPick(c)}
            className="grid h-12 place-items-center rounded-xl bg-white/5 text-2xl transition-transform hover:bg-white/10 active:scale-90"
          >
            <span className="animate-[gift-bob_2.6s_ease-in-out_infinite]">{c}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/* ---------- Generic bottom sheet ---------- */
export function Sheet({
  title, onClose, children, left,
}: { title: string; onClose: () => void; children: React.ReactNode; left?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative max-h-[70vh] overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[linear-gradient(180deg,oklch(0.24_0.07_290)_0%,oklch(0.16_0.045_285)_100%)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_-12px_oklch(0_0_0/70%)] animate-[slide-in-right_0.001s,fade-in_0.2s_ease-out]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
        <div className="mb-3 flex items-center gap-2">
          {left}
          <h3 className="font-display text-sm font-bold">{title}</h3>
          <button onClick={onClose} className="ml-auto grid h-8 w-8 place-items-center rounded-full bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Private inbox ---------- */
type PM = { from: "me" | "them"; text: string };
const THREADS = [
  { id: "aria", name: "Aria", avatar: "🌸", last: "See you in the room!" },
  { id: "kairo", name: "Kairo", avatar: "🎧", last: "Send me the gift list" },
  { id: "noor", name: "Noor", avatar: "💎", last: "Thanks for the gift 💖" },
];

export function InboxSheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Record<string, PM[]>>({
    aria: [{ from: "them", text: "See you in the room!" }],
    kairo: [{ from: "them", text: "Send me the gift list" }],
    noor: [{ from: "them", text: "Thanks for the gift 💖" }],
  });
  const [text, setText] = useState("");
  const thread = THREADS.find((t) => t.id === open);

  const send = () => {
    if (!text.trim() || !open) return;
    setMsgs((m) => ({ ...m, [open]: [...(m[open] ?? []), { from: "me", text: text.trim() }] }));
    setText("");
  };

  return (
    <Sheet
      title={thread ? thread.name : "Inbox"}
      onClose={onClose}
      left={
        thread ? (
          <button onClick={() => setOpen(null)} className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : undefined
      }
    >
      {!thread ? (
        <div className="space-y-2">
          {THREADS.map((t) => (
            <button
              key={t.id}
              onClick={() => setOpen(t.id)}
              className="flex w-full items-center gap-3 rounded-2xl bg-white/5 p-3 text-left active:scale-[0.99]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-xl">{t.avatar}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold">{t.name}</span>
                <span className="block truncate text-[11px] text-white/55">
                  {msgs[t.id]?.at(-1)?.text ?? t.last}
                </span>
              </span>
            </button>
          ))}
          <p className="pt-1 text-center text-[11px] text-white/40">
            Room stays live while you chat privately.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex min-h-[30vh] flex-col gap-2">
            {(msgs[thread.id] ?? []).map((m, i) => (
              <div
                key={i}
                className={`max-w-[75%] rounded-2xl px-3 py-2 text-[13px] ${
                  m.from === "me" ? "self-end bg-primary/70" : "self-start bg-white/10"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <div className="sticky bottom-0 flex items-center gap-2 pt-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Message..."
              className="h-11 flex-1 rounded-full bg-white/8 px-4 text-[13px] outline-none placeholder:text-white/40"
            />
            <button onClick={send} className="grid h-11 w-11 place-items-center rounded-full bg-primary">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------- More sheet ---------- */
import {
  Settings2, Youtube, Coins, Swords, Dices, Music, ShoppingBag,
  Sparkles, Shirt, Brush, Type, Megaphone, Armchair, Lock, Palette,
  ShieldCheck, Crown, UserX, ListX,
} from "lucide-react";
import youtubeLogo from "@/assets/youtube-player-logo.webp.asset.json";
import { Button } from "@/components/ui/button";

type Tile = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  from: string;
  to: string;
  glow: string;
  image?: string;
  available?: boolean;
};

/* Premium gradient tile shared by both grids */
function PremiumTile({
  item, onClick, layout = "grid",
}: { item: Tile; onClick: () => void; layout?: "grid" | "row" }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      disabled={item.available === false}
      aria-label={item.available === false ? `${item.label}, coming soon` : item.label}
      className={`group relative h-auto min-w-0 overflow-hidden border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-2 text-left text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_18px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all duration-200 hover:border-white/25 hover:from-white/[0.14] disabled:cursor-not-allowed disabled:opacity-55 ${
         layout === "grid" ? "flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-lg" : "grid min-h-16 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg"
       }`}
    >
      <span
        className="pointer-events-none absolute inset-x-0 -top-10 h-20 opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
        style={{ background: `radial-gradient(60% 100% at 50% 100%, ${item.glow}, transparent 70%)` }}
      />
      <span
        className="relative grid h-10 w-10 shrink-0 place-items-center rounded-lg ring-1 ring-inset ring-white/30 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
        style={{
          backgroundImage: `linear-gradient(140deg, ${item.from}, ${item.to})`,
          boxShadow: `0 6px 18px -6px ${item.glow}`,
        }}
      >
        <span className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-b from-white/35 to-transparent opacity-70" />
        {item.image ? (
          <img src={item.image} alt="" className="relative h-7 w-7 object-contain drop-shadow" />
        ) : (
          <item.icon className="relative h-5 w-5 text-white drop-shadow" />
        )}
      </span>
      <span
        className={`relative min-w-0 text-[10px] font-semibold leading-tight text-white/90 ${
          layout === "grid" ? "text-center" : "truncate"
        }`}
      >
        {item.label}
      </span>
      {item.available === false && <span className="relative text-[8px] font-semibold uppercase text-white/45">Soon</span>}
    </Button>
  );
}

const PARTY_ITEMS: Tile[] = [
  { id: "lucky-bag", label: "Lucky Bag", icon: Coins, from: "#fbbf24", to: "#7a4a05", glow: "#fbbf24aa", available: false },
  { id: "pk", label: "PK", icon: Swords, from: "#fb7185", to: "#7a1230", glow: "#fb7185aa", available: false },
  { id: "youtube", label: "Video / Music", icon: Youtube, image: youtubeLogo.url, from: "#fb7185", to: "#7a1230", glow: "#fb7185aa" },
  { id: "ludo", label: "Ludo", icon: Dices, from: "#34d399", to: "#0b5340", glow: "#34d399aa", available: false },
];

const TOOL_ITEMS: Tile[] = [
  { id: "music", label: "Music", icon: Music, from: "#e879f9", to: "#6b1a8a", glow: "#e879f9aa" },
  { id: "store", label: "Store", icon: ShoppingBag, from: "#fbbf24", to: "#7a4a05", glow: "#fbbf24aa", available: false },
  { id: "effect", label: "Effect", icon: Sparkles, from: "#22d3ee", to: "#0b4f63", glow: "#22d3eeaa", available: false },
  { id: "items", label: "My Items", icon: Shirt, from: "#a78bfa", to: "#3b1e8f", glow: "#a78bfaaa", available: false },
  { id: "clean-chat", label: "Clean Chat", icon: Brush, from: "#38bdf8", to: "#0b3c63", glow: "#38bdf8aa", available: false },
  { id: "settings", label: "Room Settings", icon: Settings2, from: "#7c5cff", to: "#3b1e8f", glow: "#7c5cffaa" },
];

export function MoreSheet({ onClose, onAction }: { onClose: () => void; onAction?: (id: string) => void }) {
  const activate = (id: string) => {
    onAction?.(id);
    if (id !== "settings") onClose();
  };

  return (
    <Sheet title="More" onClose={onClose}>
      <div className="space-y-4 pb-2">
        <section aria-label="Party Game">
          <h4 className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase text-white/55">
            <span className="h-px flex-1 bg-white/10" />Party Game<span className="h-px flex-1 bg-white/10" />
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {PARTY_ITEMS.map((item) => <PremiumTile key={item.id} item={item} onClick={() => activate(item.id)} />)}
          </div>
        </section>
        <section aria-label="Tools">
          <h4 className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase text-white/55">
            <span className="h-px flex-1 bg-white/10" />Tools<span className="h-px flex-1 bg-white/10" />
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {TOOL_ITEMS.map((item) => <PremiumTile key={item.id} item={item} onClick={() => activate(item.id)} />)}
          </div>
        </section>
      </div>
    </Sheet>
  );
}

/* ---------- Room Settings grid ---------- */
const SETTINGS_ITEMS: Tile[] = [
  { id: "profile", label: "Room Profile", icon: ImageIcon, from: "#22d3ee", to: "#0b4f63", glow: "#22d3eeaa" },
  { id: "name", label: "Room Name", icon: Type, from: "#e879f9", to: "#5b1a6b", glow: "#e879f9aa" },
  { id: "announcement", label: "Room Announcement", icon: Megaphone, from: "#fbbf24", to: "#7a4a05", glow: "#fbbf24aa" },
  { id: "seats", label: "Number Of Seat", icon: Armchair, from: "#34d399", to: "#0b5340", glow: "#34d399aa" },
  { id: "pin", label: "Room Pin (Lock/Unlock)", icon: Lock, from: "#fb7185", to: "#7a1230", glow: "#fb7185aa" },
  { id: "theme", label: "Room Theme", icon: Palette, from: "#a78bfa", to: "#3b1e8f", glow: "#a78bfaaa" },
  { id: "admin", label: "Room Admin", icon: ShieldCheck, from: "#38bdf8", to: "#0b3c63", glow: "#38bdf8aa" },
  { id: "super-admin", label: "Room Super Admin", icon: Crown, from: "#facc15", to: "#6b4a00", glow: "#facc15aa" },
  { id: "kick-history", label: "Kick History", icon: UserX, from: "#fb923c", to: "#7a3a05", glow: "#fb923caa" },
  { id: "blocked", label: "Check Blocked List", icon: ListX, from: "#f87171", to: "#6b1414", glow: "#f87171aa" },
];

export function RoomSettingsSheet({ onClose, onAction }: { onClose: () => void; onAction?: (id: string) => void }) {
  return (
    <Sheet title="Room Settings" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 pb-2">
        {SETTINGS_ITEMS.map((it) => (
          <PremiumTile key={it.id} item={it} layout="row" onClick={() => onAction?.(it.id)} />
        ))}
      </div>
    </Sheet>
  );
}

/* ---------- Room message composer (text + gallery image) ---------- */
export function RoomChatSheet({
  onSend, onClose,
}: { onSend: (msg: { text?: string; image?: string }) => void; onClose: () => void }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (f?: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(f);
  };

  const submit = () => {
    if (!text.trim() && !image) return;
    onSend({ text: text.trim() || undefined, image: image ?? undefined });
    onClose();
  };

  return (
    <Sheet title="Room message" onClose={onClose}>
      {image && (
        <div className="relative mb-3 w-32">
          <img src={image} alt="Selected" className="h-32 w-32 rounded-xl object-cover" />
          <button
            onClick={() => setImage(null)}
            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-black/80"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button onClick={() => fileRef.current?.click()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10">
          <ImageIcon className="h-5 w-5 text-cyan-200" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          autoFocus
          placeholder="Say something..."
          className="h-11 flex-1 rounded-full bg-white/8 px-4 text-[13px] outline-none placeholder:text-white/40"
        />
        <button onClick={submit} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </Sheet>
  );
}
