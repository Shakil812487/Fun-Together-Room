import { useState, type FormEvent } from "react";
import { Play, X, Youtube } from "lucide-react";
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
  };

  const close = () => {
    setVideoId(null);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-3 backdrop-blur-sm sm:p-6" onClick={close}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="YouTube player"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <img src={youtubeLogo.url} alt="" className="h-9 w-9 rounded-lg object-contain" />
          <h2 className="min-w-0 flex-1 text-sm font-semibold">YouTube</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Close YouTube player" onClick={close}>
            <X className="h-4 w-4" />
          </Button>
        </header>

        <div className="space-y-4 p-4 sm:p-5">
          <form onSubmit={playVideo} className="flex gap-2">
            <input
              value={input}
              onChange={(event) => { setInput(event.target.value); setError(""); }}
              aria-label="YouTube link or video ID"
              placeholder="YouTube link or video ID"
              className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" aria-label="Play YouTube video" className="h-11 gap-2 px-4">
              {videoId ? <Youtube className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span className="hidden sm:inline">Play</span>
            </Button>
          </form>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="aspect-video overflow-hidden rounded-lg border border-border bg-muted">
            {videoId ? (
              <iframe
                key={videoId}
                title="YouTube video"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
                <img src={youtubeLogo.url} alt="YouTube" className="h-14 w-14 object-contain opacity-80" />
                <span className="text-xs">Ready to play</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}