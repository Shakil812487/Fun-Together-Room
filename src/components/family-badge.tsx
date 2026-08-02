import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import familyTagFrame from "@/assets/family-tag.png.asset.json";

export type FamilyBadgeData = {
  id: string;
  name: string;
  tag: string | null;
  avatar_url: string | null;
  badge_color: string;
};

export const BADGE_THEMES: Record<string, { from: string; to: string; ring: string; text: string }> = {
  crimson: { from: "rgba(150,20,60,0.92)", to: "rgba(190,80,70,0.92)", ring: "rgba(255,205,120,0.95)", text: "#FDF2D0" },
  violet: { from: "rgba(90,30,160,0.92)", to: "rgba(180,60,190,0.92)", ring: "rgba(230,200,255,0.95)", text: "#F6ECFF" },
  gold: { from: "rgba(140,95,10,0.92)", to: "rgba(215,165,45,0.92)", ring: "rgba(255,235,170,0.95)", text: "#FFF7DA" },
  ocean: { from: "rgba(10,70,140,0.92)", to: "rgba(35,150,190,0.92)", ring: "rgba(180,235,255,0.95)", text: "#EAF8FF" },
  emerald: { from: "rgba(10,90,60,0.92)", to: "rgba(40,170,110,0.92)", ring: "rgba(190,255,225,0.95)", text: "#EAFFF5" },
};

export function useMyFamily() {
  return useQuery({
    queryKey: ["my-family"],
    queryFn: async (): Promise<FamilyBadgeData | null> => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return null;
      const { data } = await (supabase as any)
        .from("family_members")
        .select("families(id,name,tag,avatar_url,badge_color)")
        .eq("user_id", auth.user.id)
        .maybeSingle();
      return (data?.families as FamilyBadgeData) ?? null;
    },
  });
}

/** Family shortcut badge — shown in the room for every member of a family. */
export function FamilyBadge({
  family,
  size = "sm",
  asLink = true,
}: {
  family: FamilyBadgeData;
  size?: "sm" | "md";
  asLink?: boolean;
}) {
  const theme = BADGE_THEMES[family.badge_color] ?? BADGE_THEMES.crimson;
  const h = size === "sm" ? "h-[22px]" : "h-8";
  const av = size === "sm" ? "h-[18px] w-[18px]" : "h-6 w-6";
  const label = (family.tag || family.name).toUpperCase();

  const inner = (
    <span
      className={`inline-flex ${h} max-w-[150px] items-center gap-1 rounded-full pl-[2px] pr-2 backdrop-blur-md active:scale-95 transition-transform`}
      style={{
        background: `linear-gradient(100deg, ${theme.from}, ${theme.to})`,
        border: `1px solid ${theme.ring}`,
        boxShadow: `0 0 10px ${theme.from}, inset 0 0 8px rgba(255,255,255,0.14)`,
      }}
    >
      <span
        className={`${av} shrink-0 overflow-hidden rounded-full`}
        style={{ border: `1.5px solid ${theme.ring}`, boxShadow: `0 0 6px ${theme.ring}` }}
      >
        {family.avatar_url ? (
          <img src={family.avatar_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center bg-black/50 text-[8px] font-black" style={{ color: theme.text }}>
            {label.slice(0, 1)}
          </span>
        )}
      </span>
      <span
        className="truncate text-[9px] font-black italic tracking-wider"
        style={{ color: theme.text, textShadow: "0 1px 2px rgba(0,0,0,0.55)" }}
      >
        {label}
      </span>
    </span>
  );

  if (!asLink) return inner;
  return (
    <Link to="/family" aria-label={`Family ${label}`}>
      {inner}
    </Link>
  );
}

/** Shown when the user has no family yet. */
export function CreateFamilyChip() {
  return (
    <Link
      to="/family"
      className="inline-flex h-[22px] items-center gap-1 rounded-full border border-amber-300/40 bg-black/45 px-2 text-[9px] font-bold text-amber-200 backdrop-blur-md active:scale-95 transition-transform"
    >
      + Family
    </Link>
  );
}

/** Premium PNG family tag — dynamic DP (left) + family name (right). Whole tag is clickable. */
export function FamilyTag({
  family,
  onOpen,
}: {
  family: FamilyBadgeData | null;
  onOpen?: () => void;
}) {
  const name = (family?.tag || family?.name || "FT Official").toUpperCase();
  const handleClick = () => {
    // Placeholder — family profile page opens here in the future.
    onOpen?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Family ${name}`}
      className="relative block h-[34px] w-[125px] shrink-0 active:scale-95 transition-transform"
    >
      <img src={familyTagFrame.url} alt="" className="h-full w-full object-contain" />
      {/* Dynamic family DP inside the left medallion */}
      <span className="absolute left-[1.2%] top-[0%] h-[100%] w-[28%] rounded-full bg-[#3b0709]" />
      <span className="absolute left-[2.2%] top-[3%] h-[93%] w-[26%] overflow-hidden rounded-full">
        {family?.avatar_url ? (
          <img src={family.avatar_url} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center rounded-full bg-[#3b0709] text-[9px] font-black text-amber-200">
            {name.slice(0, 1)}
          </span>
        )}
      </span>
      {/* Dynamic family name over the plate */}
      <span
        className="absolute left-[30%] right-[5%] top-1/2 -translate-y-1/2 truncate rounded-full px-1 text-center text-[10px] font-black italic tracking-wide"
        style={{
          background: "linear-gradient(180deg, #8d0f10, #5d0708)",
          color: "#FFD87A",
          textShadow: "0 1px 2px rgba(0,0,0,0.6)",
        }}
      >
        {name}
      </span>
    </button>
  );
}
