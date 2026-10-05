import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type NameStyle = {
  id: string;
  label: string;
  colors: string[];
  edge: string;
  highlight: string;
  fire?: boolean;
};

/** 12 animated nickname styles */
export const NAME_STYLES: NameStyle[] = [
  { id: "lava", label: "Blazing Lava", colors: ["#260000", "#720006", "#d0180b", "#ff6a16", "#fff2a6", "#ff3b0a", "#7d0005", "#260000"], edge: "#2a0000", highlight: "#fff4b0", fire: true },
  { id: "rainbow", label: "Rainbow", colors: ["#ff1f2d", "#ff6b00", "#ffd600", "#a8f000", "#00c853", "#00d9d9", "#1685ff", "#3247d5", "#7b32d9", "#e02cda", "#ff3d87", "#ff1f2d"], edge: "#28134f", highlight: "#ffffff" },
  { id: "blue", label: "Electric Blue", colors: ["#011842", "#0646a5", "#148cff", "#d9fbff", "#39d8ff", "#0a63dc", "#011842"], edge: "#001335", highlight: "#e9fdff", fire: true },
  { id: "purple", label: "Royal Purple", colors: ["#210034", "#521082", "#9a37db", "#f5d7ff", "#c764f2", "#6f1aac", "#210034"], edge: "#1c002d", highlight: "#f9e7ff" },
  { id: "bronze", label: "Bronze Fire", colors: ["#2b1208", "#6e3215", "#b5662e", "#ffe0a3", "#d58a49", "#7b3d1b", "#2b1208"], edge: "#251006", highlight: "#fff0c2", fire: true },
  { id: "gold", label: "Imperial Gold", colors: ["#463000", "#9b6800", "#e5af19", "#fff8ba", "#f4c735", "#a66d00", "#463000"], edge: "#3a2700", highlight: "#fffbd7" },
  { id: "emerald", label: "Emerald", colors: ["#00291b", "#006b48", "#00b977", "#d9ffe9", "#38df96", "#08734f", "#00291b"], edge: "#00241a", highlight: "#e8fff1" },
  { id: "pink", label: "Rose Neon", colors: ["#4d0828", "#9d2753", "#e85f8f", "#ffe1ea", "#f596b6", "#ae365f", "#4d0828"], edge: "#3d061f", highlight: "#fff0f5" },
  { id: "sunset", label: "Sunset", colors: ["#5a0828", "#c21f3f", "#ff5935", "#ffe28a", "#ff9b21", "#dd3150", "#5a0828"], edge: "#48051e", highlight: "#fff2be" },
  { id: "galaxy", label: "Galaxy", colors: ["#12073e", "#39208f", "#8153e9", "#f4dcff", "#db4fc4", "#299dd7", "#39208f", "#12073e"], edge: "#10052f", highlight: "#f5eaff" },
  { id: "ice", label: "Arctic Ice", colors: ["#063149", "#167ca1", "#69d4e8", "#ffffff", "#c9f8ff", "#4baec7", "#063149"], edge: "#052b3e", highlight: "#ffffff" },
  { id: "chrome", label: "Platinum", colors: ["#20242a", "#656d76", "#c5cbd1", "#ffffff", "#8c949d", "#e9edf0", "#4a5058", "#20242a"], edge: "#16191d", highlight: "#ffffff" },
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
