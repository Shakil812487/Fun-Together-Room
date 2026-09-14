import { useEffect, useState } from "react";

/** Seat modes available to everyone */
export const SEAT_MODES = [2, 5, 8, 9, 12, 15, 20] as const;
/** Premium mode — only SVIP / Prime / Officials, granted from the owner panel */
export const SVIP_SEAT_MODE = 23;

export type SeatGrant = {
  id: string;                 // room id or user id
  kind: "room" | "user";
  tier: "SVIP" | "Prime" | "Official";
  active: boolean;
  at: number;
};

const KEY = "ft-seat23-grants";
export const SEAT_ACCESS_EVENT = "ft-seat23-change";

export function readGrants(): SeatGrant[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as SeatGrant[];
  } catch {
    return [];
  }
}

export function writeGrants(next: SeatGrant[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(SEAT_ACCESS_EVENT));
  return next;
}

/** 23-seat mode is unlocked when at least one grant is switched on */
export function isSeat23Unlocked(grants = readGrants()) {
  return grants.some((g) => g.active);
}

export function useSeatGrants() {
  const [grants, setGrants] = useState<SeatGrant[]>([]);

  useEffect(() => {
    const sync = () => setGrants(readGrants());
    sync();
    window.addEventListener(SEAT_ACCESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SEAT_ACCESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const save = (next: SeatGrant[]) => setGrants(writeGrants(next));
  return { grants, save, unlocked: isSeat23Unlocked(grants) };
}
