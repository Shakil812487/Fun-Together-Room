import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type NameStyle = {
  id: string;
  label: string;
  colors: string[];
  glow: string;
  highlight: string;
  fire?: boolean;
};

/** 12 vibrant animated nickname styles (first color = last color for a seamless loop) */
export const NAME_STYLES: NameStyle[] = [
  { id: "lava", label: "Blazing Lava", colors: ["#FF0033", "#FF5E00", "#FFD700", "#FFF6B0", "#FF5E00", "#FF0033"], glow: "#FF3A1A", highlight: "#FFFBE0", fire: true },
  { id: "rainbow", label: "Rainbow", colors: ["#FF0033", "#FF6600", "#FFD700", "#C8FF00", "#39FF14", "#00FFA3", "#00E5FF", "#0091FF", "#2B5BFF", "#7B2CFF", "#B026FF", "#FF2BD6", "#FF6EC7", "#FF0033"], glow: "#FF4FD8", highlight: "#FFFFFF" },
  { id: "blue", label: "Electric Blue", colors: ["#00C6FF", "#0072FF", "#7DF9FF", "#FFFFFF", "#00C6FF"], glow: "#1FA8FF", highlight: "#FFFFFF", fire: true },
  { id: "purple", label: "Royal Purple", colors: ["#B026FF", "#FF2BD6", "#F0C8FF", "#7B2CFF", "#B026FF"], glow: "#C040FF", highlight: "#FFF0FF" },
  { id: "bronze", label: "Bronze Fire", colors: ["#FF7A18", "#FFB347", "#FFE6B8", "#E08A3C", "#FF7A18"], glow: "#FF8A2A", highlight: "#FFF4D6", fire: true },
  { id: "gold", label: "Imperial Gold", colors: ["#FFD700", "#FFF7B0", "#FFB300", "#FFE55C", "#FFD700"], glow: "#FFC400", highlight: "#FFFFF0" },
  { id: "emerald", label: "Emerald", colors: ["#00FF95", "#00E0FF", "#C8FFE4", "#00D46F", "#00FF95"], glow: "#00FF9C", highlight: "#F0FFF8" },
  { id: "pink", label: "Rose Neon", colors: ["#FF2E93", "#FF8AC4", "#FFE0F0", "#FF4FA8", "#FF2E93"], glow: "#FF3FA0", highlight: "#FFF5FA" },
  { id: "sunset", label: "Sunset", colors: ["#FF0033", "#FF5E00", "#FFD700", "#FF2BD6", "#FF0033"], glow: "#FF3B6B", highlight: "#FFF6E0", fire: true },
  { id: "galaxy", label: "Galaxy", colors: ["#7B2CFF", "#FF2BD6", "#00E5FF", "#B026FF", "#7B2CFF"], glow: "#A64DFF", highlight: "#F8F0FF" },
  { id: "ice", label: "Arctic Ice", colors: ["#7DF9FF", "#FFFFFF", "#00C6FF", "#BFF6FF", "#7DF9FF"], glow: "#6AE8FF", highlight: "#FFFFFF" },
  { id: "chrome", label: "Platinum", colors: ["#E6E9ED", "#FFFFFF", "#9AA3AD", "#FFFFFF", "#E6E9ED"], glow: "#CFE3FF", highlight: "#FFFFFF" },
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
