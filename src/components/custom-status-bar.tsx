import { useEffect, useState } from "react";
import { Signal, Wifi, BatteryMedium } from "lucide-react";

/**
 * Custom in-app status bar that replaces the native Android/browser
 * status bar. Shows live time, signal, wifi, and battery.
 */
export function CustomStatusBar() {
  const [time, setTime] = useState(() => formatTime(new Date()));
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({
    level: 0.87,
    charging: true,
  });

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(new Date())), 15_000);
    return () => clearInterval(id);
  }, []);

  // Battery API (Chromium mobile)
  useEffect(() => {
    let mounted = true;
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (t: string, fn: () => void) => void;
        removeEventListener: (t: string, fn: () => void) => void;
      }>;
    };
    if (typeof nav.getBattery !== "function") return;

    nav.getBattery().then((b) => {
      if (!mounted) return;
      const update = () => setBattery({ level: b.level, charging: b.charging });
      update();
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
    }).catch(() => {});

    return () => { mounted = false; };
  }, []);

  const pct = Math.round(battery.level * 100);

  return (
    <div
      className="relative z-40 flex items-center justify-between px-4 pt-[env(safe-area-inset-top)] pb-1 text-white/95 select-none"
      style={{ minHeight: "calc(env(safe-area-inset-top) + 22px)" }}
    >
      {/* Left: time */}
      <div className="flex items-center gap-1.5 text-[13px] font-semibold tracking-wide">
        <span>{time}</span>
      </div>

      {/* Right: signal / wifi / battery */}
      <div className="flex items-center gap-1.5 text-[11px] font-semibold">
        <Signal className="h-3.5 w-3.5" strokeWidth={2.5} />
        <Wifi className="h-3.5 w-3.5" strokeWidth={2.5} />
        <div className="flex items-center gap-0.5">
          <BatteryMedium className="h-4 w-4" strokeWidth={2.2} />
          <span className={battery.charging ? "text-emerald-300" : ""}>
            {pct}%{battery.charging ? "⚡" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

function formatTime(d: Date) {
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}
