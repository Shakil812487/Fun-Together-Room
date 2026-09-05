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
      <div className="relative max-h-[70vh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-[oklch(0.18_0.05_285)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] animate-[slide-in-right_0.001s,fade-in_0.2s_ease-out]">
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
  Settings2, Flag, Minimize2, Info, LifeBuoy,
  Image as ImageIcon, Image as ImgIcon, Type, Megaphone, Armchair, Lock, Palette,
  ShieldCheck, Crown, UserX, ListX,
} from "lucide-react";

const MORE_ITEMS = [
  { id: "settings", label: "Settings", icon: Settings2 },
  { id: "minimize", label: "Minimize", icon: Minimize2 },
  { id: "info", label: "Room Info", icon: Info },
  { id: "report", label: "Report", icon: Flag },
  { id: "help", label: "Help", icon: LifeBuoy },
];

export function MoreSheet({ onClose, onAction }: { onClose: () => void; onAction?: (id: string) => void }) {
  return (
    <Sheet title="More" onClose={onClose}>
      <div className="grid grid-cols-3 gap-3 pb-2">
        {MORE_ITEMS.map((it) => (
          <button
            key={it.id}
            onClick={() => { onAction?.(it.id); if (it.id !== "settings") onClose(); }}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white/5 p-4 transition-transform hover:bg-white/10 active:scale-95"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10">
              <it.icon className="h-5 w-5 text-fuchsia-200" />
            </span>
            <span className="text-[11px] text-white/75">{it.label}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/* ---------- Room Settings grid ---------- */
const SETTINGS_ITEMS = [
  { id: "profile", label: "Room Profile", icon: ImgIcon, tint: "text-cyan-200" },
  { id: "name", label: "Room Name", icon: Type, tint: "text-fuchsia-200" },
  { id: "announcement", label: "Room Announcement", icon: Megaphone, tint: "text-amber-200" },
  { id: "seats", label: "Number Of Seat", icon: Armchair, tint: "text-emerald-200" },
  { id: "pin", label: "Room Pin (Lock/Unlock)", icon: Lock, tint: "text-rose-200" },
  { id: "theme", label: "Room Theme", icon: Palette, tint: "text-violet-200" },
  { id: "admin", label: "Room Admin", icon: ShieldCheck, tint: "text-sky-200" },
  { id: "super-admin", label: "Room Super Admin", icon: Crown, tint: "text-yellow-200" },
  { id: "kick-history", label: "Kick History", icon: UserX, tint: "text-orange-200" },
  { id: "blocked", label: "Check Blocked List", icon: ListX, tint: "text-red-200" },
];

export function RoomSettingsSheet({ onClose, onAction }: { onClose: () => void; onAction?: (id: string) => void }) {
  return (
    <Sheet title="Room Settings" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 pb-2">
        {SETTINGS_ITEMS.map((it) => (
          <button
            key={it.id}
            onClick={() => onAction?.(it.id)}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left transition-all hover:bg-white/10 active:scale-[0.97]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10">
              <it.icon className={`h-5 w-5 ${it.tint}`} />
            </span>
            <span className="text-[12px] font-medium leading-tight text-white/85">{it.label}</span>
          </button>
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
