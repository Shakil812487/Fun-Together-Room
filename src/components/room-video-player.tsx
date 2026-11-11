import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link2, Play, RefreshCw, Volume2, VolumeX, X, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import youtubeLogo from "@/assets/youtube-player-logo.webp.asset.json";

function getYoutubeVideoId(value: string) {
  const input = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    let id: string | null = null;

    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
      id = url.searchParams.get("v");
      if (!id) {
        const parts = url.pathname.split("/").filter(Boolean);
        if (["embed", "shorts", "live"].includes(parts[0] ?? "")) id = parts[1] ?? null;
      }
    }

    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function RoomVideoPlayer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [videoId, setVideoId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const [editing, setEditing] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  if (!open) return null;

  const playVideo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = getYoutubeVideoId(input);
    if (!id) {
      setError("Enter a valid YouTube link or video ID.");
      setVideoId(null);
      return;
    }
    setError("");
    setVideoId(id);
    setEditing(false);
  };

  const close = () => {
    setVideoId(null);
    setError("");
    onClose();
  };

  return (
    <section aria-label="YouTube room player" className="mb-2 overflow-hidden rounded-lg border border-cyan-400/30 bg-gradient-to-b from-blue-950/90 to-slate-950/90 text-card-foreground shadow-lg shadow-cyan-950/50">
      <header className="flex min-h-11 items-center gap-2 border-b border-border/70 bg-black/20 px-2.5">
        <img src={youtubeLogo.url} alt="" className="h-7 w-7 shrink-0 object-contain" />
        <h2 className="min-w-0 flex-1 text-xs font-bold text-cyan-100">Blue Theater</h2>
        {videoId && (
          <Button type="button" variant="ghost" size="icon" aria-label="Change video" title="Change video" onClick={() => setEditing((v) => !v)} className="h-8 w-8 text-cyan-200">
            <Link2 className="h-4 w-4" />
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Replay video"
          title="Replay video"
          disabled={!videoId}
          onClick={() => setRefreshKey((key) => key + 1)}
          className="h-8 w-8"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={muted ? "Unmute video" : "Mute video"}
          title={muted ? "Unmute video" : "Mute video"}
          disabled={!videoId}
          onClick={() => {
            const nextMuted = !muted;
            setMuted(nextMuted);
            iframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: "command", func: nextMuted ? "mute" : "unMute", args: [] }),
              "https://www.youtube-nocookie.com",
            );
          }}
          className="h-8 w-8"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label="Close video room" title="Close video room" onClick={close} className="h-8 w-8 text-cyan-200 hover:text-cyan-100">
          <X className="h-4 w-4" />
        </Button>
      </header>

      <div className="space-y-2 p-2">
        {(editing || !videoId) && (<form onSubmit={playVideo} className="flex gap-2">
          <input
            value={input}
            onChange={(event) => { setInput(event.target.value); setError(""); }}
            aria-label="YouTube link or video ID"
            placeholder="Paste YouTube link or video ID"
            className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background/90 px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button type="submit" aria-label="Play YouTube video" className="h-9 gap-1.5 px-3 text-xs">
            {videoId ? <Youtube className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            Play
          </Button>
        </form>)}
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}

        <div className="aspect-video overflow-hidden rounded-md border border-cyan-400/30 bg-muted shadow-[0_0_18px_-4px] shadow-cyan-500/40">
          {videoId ? (
            <iframe
              key={`${videoId}-${refreshKey}`}
              ref={iframeRef}
              title="YouTube video"
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&controls=1&enablejsapi=1&rel=0`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1 text-muted-foreground">
              <img src={youtubeLogo.url} alt="YouTube" className="h-10 w-10 object-contain opacity-80" />
              <span className="text-[11px]">Ready to play</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}