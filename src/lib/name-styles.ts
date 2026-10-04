import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type NameStyle = { id: string; label: string; colors: string[]; fire?: boolean };

/** 12 animated nickname styles */
export const NAME_STYLES: NameStyle[] = [
  { id: "lava", label: "Blazing Lava", colors: ["#5a0000", "#c1121f", "#ff4d00", "#ffd166", "#c1121f", "#5a0000"], fire: true },
  { id: "rainbow", label: "Rainbow", colors: ["#ff3b3b", "#ff9f1c", "#ffe600", "#2ee86b", "#1ec8ff", "#8b5cff", "#ff4fd8", "#ff3b3b"] },
  { id: "blue", label: "Electric Blue", colors: ["#03256c", "#1768ff", "#5ee7ff", "#ffffff", "#1768ff", "#03256c"], fire: true },
  { id: "purple", label: "Royal Purple", colors: ["#2d0057", "#8a2be2", "#e07bff", "#ffffff", "#8a2be2", "#2d0057"] },
  { id: "bronze", label: "Bronze Fire", colors: ["#4a2511", "#a0522d", "#e3a869", "#fff1c9", "#a0522d", "#4a2511"], fire: true },
  { id: "gold", label: "Imperial Gold", colors: ["#7a5200", "#d4a017", "#fff3b0", "#ffd700", "#7a5200"] },
  { id: "emerald", label: "Emerald", colors: ["#00391f", "#00b36b", "#7dffb2", "#ffffff", "#00b36b", "#00391f"] },
  { id: "pink", label: "Rose Neon", colors: ["#7a0040", "#ff2d95", "#ffb3d9", "#ffffff", "#ff2d95", "#7a0040"] },
  { id: "sunset", label: "Sunset", colors: ["#ff0054", "#ff5400", "#ffbd00", "#ff5400", "#ff0054"] },
  { id: "galaxy", label: "Galaxy", colors: ["#1a0b5e", "#5b2bff", "#ff4fd8", "#2ec5ff", "#5b2bff", "#1a0b5e"] },
  { id: "ice", label: "Arctic Ice", colors: ["#0b4f6c", "#7fdbff", "#ffffff", "#b8f2ff", "#0b4f6c"] },
  { id: "chrome", label: "Platinum", colors: ["#3a3a3a", "#bfbfbf", "#ffffff", "#8c8c8c", "#3a3a3a"] },
];

export const NAME_STYLE_EVENT = "ft-name-style-change";
const db = supabase as any;

export type NameStyleGrant = { id: string; style: string; at: number };

export async function fetchNameStyles(): Promise<NameStyleGrant[]> {
  const { data, error } = await db.from("name_styles").select("target_id,style,created_at").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => ({ id: r.target_id, style: r.style, at: new Date(r.created_at).getTime() }));
}

const notify = () => window.dispatchEvent(new CustomEvent(NAME_STYLE_EVENT));

export async function setNameStyle(id: string, style: string) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await db.from("name_styles").upsert({ target_id: id, style, created_by: user?.id ?? null });
  if (error) throw error;
  notify();
}

export async function removeNameStyle(id: string) {
  const { error } = await db.from("name_styles").delete().eq("target_id", id);
  if (error) throw error;
  notify();
}

export function useNameStyles() {
  const [grants, setGrants] = useState<NameStyleGrant[]>([]);
  const reload = useCallback(async () => {
    try { setGrants(await fetchNameStyles()); } catch { /* keep */ }
  }, []);
  useEffect(() => {
    reload();
    window.addEventListener(NAME_STYLE_EVENT, reload);
    return () => window.removeEventListener(NAME_STYLE_EVENT, reload);
  }, [reload]);
  const styleFor = (...keys: (string | undefined | null)[]) =>
    grants.find((g) => keys.some((k) => k && k.toLowerCase() === g.id.toLowerCase()))?.style;
  return { grants, reload, styleFor };
}
