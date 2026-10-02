import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Seat modes available to everyone */
export const SEAT_MODES = [2, 5, 8, 9, 12, 15, 20] as const;
/** Premium mode — only SVIP / Prime / Officials, granted from the owner panel */
export const SVIP_SEAT_MODE = 23;

export type SeatGrant = {
  id: string; // room id or user id
  kind: "room" | "user";
  tier: "SVIP" | "Prime" | "Official";
  active: boolean;
  at: number;
};

export const SEAT_ACCESS_EVENT = "ft-seat23-change";

const db = supabase as any;

export async function fetchGrants(): Promise<SeatGrant[]> {
  const { data, error } = await db
    .from("seat_grants")
    .select("target_id,kind,tier,active,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.target_id,
    kind: r.kind,
    tier: r.tier,
    active: r.active,
    at: new Date(r.created_at).getTime(),
  }));
}

const notify = () => window.dispatchEvent(new CustomEvent(SEAT_ACCESS_EVENT));

export async function addGrant(g: Omit<SeatGrant, "at">) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await db.from("seat_grants").insert({
    target_id: g.id, kind: g.kind, tier: g.tier, active: g.active, created_by: user?.id ?? null,
  });
  if (error) throw error;
  notify();
}

export async function setGrantActive(id: string, kind: SeatGrant["kind"], active: boolean) {
  const { error } = await db.from("seat_grants").update({ active }).eq("target_id", id).eq("kind", kind);
  if (error) throw error;
  notify();
}

export async function removeGrant(id: string, kind: SeatGrant["kind"]) {
  const { error } = await db.from("seat_grants").delete().eq("target_id", id).eq("kind", kind);
  if (error) throw error;
  notify();
}

/** 23 seat unlocked when an active grant matches this room or the signed-in user */
export function isSeat23Unlocked(grants: SeatGrant[], roomId?: string, userId?: string | null) {
  return grants.some(
    (g) => g.active && ((g.kind === "room" && g.id === roomId) || (g.kind === "user" && !!userId && g.id === userId)),
  );
}

export function useSeatGrants(roomId?: string) {
  const [grants, setGrants] = useState<SeatGrant[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setGrants(await fetchGrants());
    } catch {
      /* keep previous */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
    window.addEventListener(SEAT_ACCESS_EVENT, reload);
    return () => window.removeEventListener(SEAT_ACCESS_EVENT, reload);
  }, [reload]);

  return { grants, loading, reload, unlocked: isSeat23Unlocked(grants, roomId, userId) };
}
