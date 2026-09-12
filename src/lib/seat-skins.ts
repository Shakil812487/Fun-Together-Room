import { useEffect, useState } from "react";
import classicSeatPurple from "@/assets/seat-purple.png.asset.json";
import classicSeatBlue from "@/assets/seat-blue.png.asset.json";
import uploadedSeatPurple from "@/assets/seat-purple-uploaded.png.asset.json";
import uploadedSeatBlue from "@/assets/seat-blue-uploaded.png.asset.json";

export const DEFAULT_ROOM_ID = "10000000";

export type SeatSkin = {
  id: string;
  name: string;
  desc: string;
  /** image url for top (owner/super) seats */
  top?: string;
  /** image url for normal seats */
  normal?: string;
  /** css gradient used when no image is supplied */
  topCss?: string;
  normalCss?: string;
};

export const SEAT_SKINS: SeatSkin[] = [
  {
    id: "royal-throne",
    name: "Royal Throne",
    desc: "New jeweled purple and blue throne set",
    top: uploadedSeatPurple.url,
    normal: uploadedSeatBlue.url,
  },
  {
    id: "classic-royal-throne",
    name: "Classic Royal Throne",
    desc: "Original purple and blue throne set",
    top: classicSeatPurple.url,
    normal: classicSeatBlue.url,
  },
  {
    id: "amber-crown",
    name: "Amber Crown",
    desc: "Golden medallion seats with warm glow",
    topCss: "linear-gradient(145deg,#fde68a,#b45309)",
    normalCss: "linear-gradient(145deg,#fbbf24,#7a4a05)",
  },
  {
    id: "aqua-pulse",
    name: "Aqua Pulse",
    desc: "Cyan neon rings, cool and clean",
    topCss: "linear-gradient(145deg,#67e8f9,#0e7490)",
    normalCss: "linear-gradient(145deg,#22d3ee,#0b4f63)",
  },
  {
    id: "rose-velvet",
    name: "Rose Velvet",
    desc: "Soft rose gradient medallions",
    topCss: "linear-gradient(145deg,#fda4af,#9f1239)",
    normalCss: "linear-gradient(145deg,#fb7185,#7a1230)",
  },
  {
    id: "emerald-forest",
    name: "Emerald Forest",
    desc: "Deep green luxury seats",
    topCss: "linear-gradient(145deg,#6ee7b7,#065f46)",
    normalCss: "linear-gradient(145deg,#34d399,#0b5340)",
  },
];

export type SeatSkinConfig = { enabled: boolean; skinId: string };

const KEY = (roomId: string) => `seatSkin:${roomId}`;
export const SEAT_SKIN_EVENT = "seat-skin-change";

export function readSeatSkin(roomId: string): SeatSkinConfig {
  if (typeof window === "undefined") return { enabled: false, skinId: SEAT_SKINS[0].id };
  try {
    const raw = window.localStorage.getItem(KEY(roomId));
    if (!raw) return { enabled: false, skinId: SEAT_SKINS[0].id };
    const parsed = JSON.parse(raw) as SeatSkinConfig;
    return {
      enabled: !!parsed.enabled,
      skinId: SEAT_SKINS.some((s) => s.id === parsed.skinId) ? parsed.skinId : SEAT_SKINS[0].id,
    };
  } catch {
    return { enabled: false, skinId: SEAT_SKINS[0].id };
  }
}

export function writeSeatSkin(roomId: string, cfg: SeatSkinConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY(roomId), JSON.stringify(cfg));
  window.dispatchEvent(new CustomEvent(SEAT_SKIN_EVENT, { detail: { roomId } }));
}

export function useSeatSkin(roomId: string) {
  const [cfg, setCfg] = useState<SeatSkinConfig>({ enabled: false, skinId: SEAT_SKINS[0].id });
  useEffect(() => {
    const sync = () => setCfg(readSeatSkin(roomId));
    sync();
    window.addEventListener(SEAT_SKIN_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SEAT_SKIN_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [roomId]);
  const skin = SEAT_SKINS.find((s) => s.id === cfg.skinId) ?? SEAT_SKINS[0];
  return { enabled: cfg.enabled, skin };
}
