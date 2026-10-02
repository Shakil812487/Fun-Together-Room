import { useEffect, useRef, useState } from "react";
import {
  Music4, Play, Pause, SkipBack, SkipForward, Upload, Volume2, VolumeX, Repeat, Shuffle, Trash2, X,
} from "lucide-react";
import { toast } from "sonner";
import { Slider } from "@/components/ui/slider";

type Track = { id: string; name: string; url: string; duration?: number };

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

function Visualizer({ playing }: { playing: boolean }) {
  return (
    <div className="flex h-12 items-end gap-1">
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-gradient-to-t from-fuchsia-500/50 to-cyan-300"
          style={{
            height: playing ? undefined : "6px",
            animation: playing ? `eq-bounce ${0.6 + (i % 7) * 0.14}s ease-in-out ${(i % 5) * 0.08}s infinite alternate` : "none",
          }}
        />
      ))}
    </div>
  );
}

/** Room music player. Stays mounted so songs keep playing when the sheet is closed. */
export function RoomMusicPlayer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const current = tracks[index];

  useEffect(() => {
    const a = audioRef.current;
    if (a) a.volume = muted ? 0 : volume;
  }, [volume, muted, current]);

  const load = (files: FileList | null) => {
    if (!files?.length) return;
    const next = Array.from(files).map((f) => ({
      id: `${f.name}-${f.size}-${f.lastModified}`,
      name: f.name.replace(/\.[^.]+$/, ""),
      url: URL.createObjectURL(f),
    }));
    setTracks((prev) => [...prev, ...next.filter((n) => !prev.some((p) => p.id === n.id))]);
    toast.success(`${next.length} song${next.length > 1 ? "s" : ""} added`);
  };
  const playAt = (i: number) => {
    setIndex(i);
    setPlaying(true);
    requestAnimationFrame(() => audioRef.current?.play().catch(() => setPlaying(false)));
  };
  const toggle = () => {
    const a = audioRef.current;
    if (!a || !current) return;
    if (a.paused) a.play().catch(() => {}); else a.pause();
  };
  const step = (dir: 1 | -1) => {
    if (!tracks.length) return;
    playAt(shuffle ? Math.floor(Math.random() * tracks.length) : (index + dir + tracks.length) % tracks.length);
  };
  const btn = (on = false) =>
    `grid h-9 w-9 place-items-center rounded-full transition active:scale-90 ${on ? "bg-fuchsia-500/40 text-white" : "text-white/70 hover:bg-white/10"}`;

  return (
    <>
      <audio
        ref={audioRef}
        src={current?.url}
        loop={loop}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => (loop ? undefined : step(1))}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <input ref={fileRef} type="file" accept="audio/*" multiple className="hidden"
        onChange={(e) => { load(e.target.files); e.target.value = ""; }} />
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
          <div
            className="w-full max-w-md rounded-t-3xl border-t border-white/10 bg-[#140b26]/95 p-4 pb-6 text-white backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold">Music</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-600 px-3 py-1.5 text-xs font-semibold">
                  <Upload className="h-3.5 w-3.5" /> Add songs
                </button>
                <button onClick={onClose} aria-label="Close" className={btn()}><X className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <div className="pointer-events-none absolute -top-12 right-0 h-36 w-36 rounded-full bg-fuchsia-500/30 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 ${playing ? "animate-spin [animation-duration:6s]" : ""}`}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#140b26]"><Music4 className="h-3 w-3" /></span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{current?.name ?? "No song loaded"}</div>
                  <div className="text-xs text-white/55">
                    {tracks.length ? `Track ${index + 1} of ${tracks.length}` : "Add songs from your phone to begin"}
                  </div>
                  <div className="mt-2"><Visualizer playing={playing} /></div>
                </div>
              </div>
              <div className="relative mt-3 flex items-center gap-2 text-[11px] tabular-nums text-white/60">
                <span className="w-9">{fmt(time)}</span>
                <Slider value={[duration ? (time / duration) * 100 : 0]} max={100} step={0.1} className="flex-1"
                  onValueChange={([v]) => { const a = audioRef.current; if (a && duration) { a.currentTime = (v / 100) * duration; setTime(a.currentTime); } }} />
                <span className="w-9 text-right">{fmt(duration)}</span>
              </div>
              <div className="relative mt-3 flex items-center justify-between">
                <button className={btn(shuffle)} onClick={() => setShuffle((s) => !s)} aria-label="Shuffle"><Shuffle className="h-4 w-4" /></button>
                <button className={btn()} onClick={() => step(-1)} aria-label="Previous"><SkipBack className="h-4 w-4" /></button>
                <button onClick={toggle} disabled={!current} aria-label={playing ? "Pause" : "Play"}
                  className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 shadow-[0_0_20px_rgba(217,70,239,0.5)] disabled:opacity-40">
                  {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </button>
                <button className={btn()} onClick={() => step(1)} aria-label="Next"><SkipForward className="h-4 w-4" /></button>
                <button className={btn(loop)} onClick={() => setLoop((l) => !l)} aria-label="Repeat"><Repeat className="h-4 w-4" /></button>
              </div>
              <div className="relative mt-3 flex items-center gap-2">
                <button className={btn()} onClick={() => setMuted((m) => !m)} aria-label="Mute">
                  {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <Slider value={[muted ? 0 : volume * 100]} max={100} className="flex-1"
                  onValueChange={([v]) => { setVolume(v / 100); setMuted(v === 0); }} />
              </div>
            </div>

            <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
              {tracks.length === 0 ? (
                <p className="py-6 text-center text-xs text-white/50">Playlist is empty — tap “Add songs”.</p>
              ) : tracks.map((t, i) => (
                <div key={t.id} onClick={() => playAt(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === index ? "bg-fuchsia-500/20" : "bg-white/[0.04]"}`}>
                  {i === index && playing ? <Pause className="h-4 w-4 text-fuchsia-300" /> : <Play className="h-4 w-4 text-white/60" />}
                  <span className="min-w-0 flex-1 truncate text-sm">{t.name}</span>
                  <button aria-label="Remove" onClick={(e) => {
                    e.stopPropagation();
                    URL.revokeObjectURL(t.url);
                    setTracks((prev) => prev.filter((x) => x.id !== t.id));
                    if (i === index) { setPlaying(false); setIndex(0); }
                  }}><Trash2 className="h-4 w-4 text-rose-400" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
