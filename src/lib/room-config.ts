import { useEffect, useState } from "react";

export type RoomTheme = "aurora" | "sunset" | "ocean" | "royal" | "midnight";

export type RoomConfig = {
  name: string;
  photo: string | null;
  announcement: string;
  seatCount: number;
  pin: string | null;
  locked: boolean;
  theme: RoomTheme;
  admins: string[];
  superAdmins: string[];
  kickHistory: { name: string; at: number }[];
  blocked: string[];
};

export const ROOM_THEMES: { id: RoomTheme; name: string; css: string }[] = [
  { id: "aurora", name: "Aurora", css: "radial-gradient(ellipse at 50% 30%, oklch(0.72 0.2 340 / 0.35), transparent 55%), radial-gradient(ellipse at 85% 5%, oklch(0.82 0.15 60 / 0.25), transparent 50%), radial-gradient(ellipse at 10% 90%, oklch(0.65 0.2 240 / 0.2), transparent 55%)" },
  { id: "sunset", name: "Sunset", css: "radial-gradient(ellipse at 50% 20%, oklch(0.8 0.18 40 / 0.4), transparent 55%), radial-gradient(ellipse at 15% 85%, oklch(0.65 0.2 20 / 0.28), transparent 55%)" },
  { id: "ocean", name: "Ocean", css: "radial-gradient(ellipse at 50% 25%, oklch(0.7 0.16 220 / 0.4), transparent 55%), radial-gradient(ellipse at 85% 90%, oklch(0.75 0.14 190 / 0.25), transparent 55%)" },
  { id: "royal", name: "Royal", css: "radial-gradient(ellipse at 50% 25%, oklch(0.6 0.2 300 / 0.45), transparent 55%), radial-gradient(ellipse at 10% 10%, oklch(0.8 0.15 60 / 0.2), transparent 50%)" },
  { id: "midnight", name: "Midnight", css: "radial-gradient(ellipse at 50% 30%, oklch(0.45 0.1 270 / 0.5), transparent 60%)" },
];

export const DEFAULT_ROOM_CONFIG: RoomConfig = {
  name: "FT Meeting",
  photo: null,
  announcement: "",
  seatCount: 20,
  pin: null,
  locked: false,
  theme: "aurora",
  admins: [],
  superAdmins: [],
  kickHistory: [],
  blocked: [],
};

export function normalizeRoomSeatCount(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 2 && value <= 20 ? value : 20;
}

const KEY = "ft-room-config";
export const ROOM_CONFIG_EVENT = "ft-room-config-change";

export function readRoomConfig(): RoomConfig {
  if (typeof window === "undefined") return DEFAULT_ROOM_CONFIG;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_ROOM_CONFIG;
    const parsed = JSON.parse(raw) as Partial<RoomConfig>;
    const config = {
      ...DEFAULT_ROOM_CONFIG,
      ...parsed,
      seatCount: normalizeRoomSeatCount(parsed.seatCount),
    };
    const hasLegacyAdmins = config.admins.length === 2 && config.admins[0] === "Aria" && config.admins[1] === "Kairo";
    const hasLegacySuperAdmins = config.superAdmins.length === 1 && config.superAdmins[0] === "Noor";
    const hasLegacyAnnouncement = config.announcement === "Welcome to Fun Together — keep it friendly and enjoy the vibes!";
    if (hasLegacyAdmins) config.admins = [];
    if (hasLegacySuperAdmins) config.superAdmins = [];
    if (hasLegacyAnnouncement) config.announcement = "";
    if (hasLegacyAdmins || hasLegacySuperAdmins || hasLegacyAnnouncement || config.seatCount !== parsed.seatCount) {
      window.localStorage.setItem(KEY, JSON.stringify(config));
    }
    return config;
  } catch {
    return DEFAULT_ROOM_CONFIG;
  }
}

export function writeRoomConfig(patch: Partial<RoomConfig>) {
  const next = {
    ...readRoomConfig(),
    ...patch,
    seatCount: normalizeRoomSeatCount(patch.seatCount ?? readRoomConfig().seatCount),
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(ROOM_CONFIG_EVENT));
  return next;
}

export function useRoomConfig() {
  const [config, setConfig] = useState<RoomConfig>(DEFAULT_ROOM_CONFIG);

  useEffect(() => {
    const sync = () => setConfig(readRoomConfig());
    sync();
    window.addEventListener(ROOM_CONFIG_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ROOM_CONFIG_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = (patch: Partial<RoomConfig>) => setConfig(writeRoomConfig(patch));
  return { config, update };
}
