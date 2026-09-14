import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Music4, Play, Pause, SkipBack, SkipForward, Upload, Volume2, VolumeX, Repeat, Shuffle, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader, EmptyState } from "@/components/panel-ui";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/_authenticated/owner/music")({
  head: () => ({
    meta: [
      { title: "Audio Player — Fun Together Panel" },
      { name: "description", content: "Play music from your device inside the owner panel with a live animated player." },
      { property: "og:title", content: "Audio Player — Fun Together Panel" },
      { property: "og:description", content: "Load songs from your device and play them with a dynamic visualizer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MusicPage,
});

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
          className="w-1.5 rounded-full bg-gradient-to-t from-primary/40 to-primary"
          style={{
            height: playing ? undefined : "6px",
            animation: playing ? `eq-bounce ${0.6 + (i % 7) * 0.14}s ease-in-out ${(i % 5) * 0.08}s infinite alternate` : "none",
          }}
        />
      ))}
    </div>
  );
}

function MusicPage() {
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

  useEffect(() => () => tracks.forEach((t) => URL.revokeObjectURL(t.url)), [tracks]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = muted ? 0 : volume;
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
    if (a.paused) { a.play().catch(() => {}); setPlaying(true); } else { a.pause(); setPlaying(false); }
  };

  const step = (dir: 1 | -1) => {
    if (!tracks.length) return;
    const next = shuffle
      ? Math.floor(Math.random() * tracks.length)
      : (index + dir + tracks.length) % tracks.length;
    playAt(next);
  };

  return (
    <div className="p-4 md:p-6">
      <PageHeader
        title="Audio Player"
        subtitle="Play songs straight from your device inside the panel."
        action={
          <Button onClick={() => fileRef.current?.click()} className="gap-2">
            <Upload className="h-4 w-4" />
            Add songs
          </Button>
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => { load(e.target.files); e.target.value = ""; }}
      />

      <Card className="relative overflow-hidden p-5 mb-5">
        <div className="pointer-events-none absolute -top-16 right-0 h-48 w-48 rounded-full bg-primary/25 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/60 to-primary/10">
            <Music4 className={`h-10 w-10 text-primary-foreground ${playing ? "animate-pulse" : ""}`} />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <div className="truncate text-lg font-semibold">{current?.name ?? "No song loaded"}</div>
              <div className="text-xs text-muted-foreground">
                {tracks.length ? `Track ${index + 1} of ${tracks.length}` : "Add songs from your device to begin"}
              </div>
            </div>
            <Visualizer playing={playing} />
            <div className="flex items-center gap-3">
              <span className="w-10 text-xs tabular-nums text-muted-foreground">{fmt(time)}</span>
              <Slider
                value={[duration ? (time / duration) * 100 : 0]}
                max={100}
                step={0.1}
                onValueChange={([v]) => {
                  const a = audioRef.current;
                  if (a && duration) { a.currentTime = (v / 100) * duration; setTime(a.currentTime); }
                }}
                className="flex-1"
              />
              <span className="w-10 text-xs tabular-nums text-muted-foreground">{fmt(duration)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="icon" variant={shuffle ? "default" : "ghost"} onClick={() => setShuffle((s) => !s)}>
                <Shuffle className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => step(-1)}><SkipBack className="h-4 w-4" /></Button>
              <Button size="icon" className="h-12 w-12 rounded-full" onClick={toggle} disabled={!current}>
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <Button size="icon" variant="ghost" onClick={() => step(1)}><SkipForward className="h-4 w-4" /></Button>
              <Button size="icon" variant={loop ? "default" : "ghost"} onClick={() => setLoop((l) => !l)}>
                <Repeat className="h-4 w-4" />
              </Button>
              <div className="ml-auto flex items-center gap-2 min-w-[140px]">
                <Button size="icon" variant="ghost" onClick={() => setMuted((m) => !m)}>
                  {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Slider
                  value={[muted ? 0 : volume * 100]}
                  max={100}
                  onValueChange={([v]) => { setVolume(v / 100); setMuted(v === 0); }}
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {tracks.length === 0 ? (
        <EmptyState icon={Music4} title="Playlist is empty" hint="Tap “Add songs” to load audio files from this device." />
      ) : (
        <div className="space-y-2">
          {tracks.map((t, i) => (
            <Card
              key={t.id}
              className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${i === index ? "border-primary/60 bg-primary/5" : ""}`}
              onClick={() => playAt(i)}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                {i === index && playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.name}</span>
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  setTracks((prev) => prev.filter((x) => x.id !== t.id));
                  if (i === index) { setPlaying(false); setIndex(0); }
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </Card>
          ))}
        </div>
      )}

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
    </div>
  );
}
