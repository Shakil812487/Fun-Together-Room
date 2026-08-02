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

/* ------------------------------------------------------------------ *
 * Official Fun Together Family Tag
 * Currently renders: family photo + family name.
 * The data contract below is intentionally future-proof so the whole
 * family system can plug in later without rebuilding this component.
 * ------------------------------------------------------------------ */

export type FamilyTagData = FamilyBadgeData & {
  level?: number | null;
  owner_id?: string | null;
  leader_id?: string | null;
  co_leader_id?: string | null;
  admin_ids?: string[] | null;
  members_count?: number | null;
  online_count?: number | null;
  active_rooms?: number | null;
  weekly_contribution?: number | null;
  monthly_contribution?: number | null;
  ranking?: number | null;
  announcement?: string | null;
  join_requests?: number | null;
  achievements?: string[] | null;
  badge?: string | null;
  verified?: boolean | null;
  events?: unknown[] | null;
};

export type FamilyTagTheme = {
  key: string;
  /** Applied to the PNG frame — keeps the original artwork, only re-tints it. */
  filter: string;
  plate: string;
  text: string;
  ring: string;
  glow: string;
};

export const FAMILY_TAG_THEMES: Record<string, FamilyTagTheme> = {
  bronze: {
    key: "bronze",
    filter: "hue-rotate(-12deg) saturate(0.72) brightness(0.92)",
    plate: "linear-gradient(180deg, #7a4118, #4a2409)",
    text: "#F3C98B",
    ring: "rgba(205,140,80,0.95)",
    glow: "0 0 6px rgba(190,120,60,0.45)",
  },
  silver: {
    key: "silver",
    filter: "grayscale(0.85) brightness(1.12)",
    plate: "linear-gradient(180deg, #6b7280, #3b4048)",
    text: "#F1F5F9",
    ring: "rgba(226,232,240,0.95)",
    glow: "0 0 6px rgba(203,213,225,0.45)",
  },
  gold: {
    key: "gold",
    filter: "none",
    plate: "linear-gradient(180deg, #8d0f10, #5d0708)",
    text: "#FFD87A",
    ring: "rgba(255,214,122,0.95)",
    glow: "0 0 6px rgba(255,190,80,0.45)",
  },
  royal: {
    key: "royal",
    filter: "hue-rotate(255deg) saturate(1.05)",
    plate: "linear-gradient(180deg, #4c1d95, #2e1065)",
    text: "#EBD9FF",
    ring: "rgba(216,180,254,0.95)",
    glow: "0 0 6px rgba(168,85,247,0.5)",
  },
  diamond: {
    key: "diamond",
    filter: "hue-rotate(190deg) saturate(1.15)",
    plate: "linear-gradient(180deg, #0e4c86, #062b52)",
    text: "#D6F1FF",
    ring: "rgba(147,220,255,0.95)",
    glow: "0 0 6px rgba(56,189,248,0.5)",
  },
  legendary: {
    key: "legendary",
    filter: "saturate(1.25) brightness(1.08)",
    plate: "linear-gradient(180deg, #a1121a, #4a0a2c)",
    text: "#FFE9A8",
    ring: "rgba(255,236,170,0.98)",
    glow: "0 0 10px rgba(255,190,80,0.7)",
  },
};

export function familyThemeForLevel(level?: number | null): FamilyTagTheme {
  const l = level ?? 21;
  if (l <= 10) return FAMILY_TAG_THEMES.bronze;
  if (l <= 20) return FAMILY_TAG_THEMES.silver;
  if (l <= 40) return FAMILY_TAG_THEMES.gold;
  if (l <= 60) return FAMILY_TAG_THEMES.royal;
  if (l <= 80) return FAMILY_TAG_THEMES.diamond;
  return FAMILY_TAG_THEMES.legendary;
}

/** Premium PNG family tag — dynamic DP (left) + family name (right). Whole tag is clickable. */
export function FamilyTag({
  family,
  onOpen,
  className = "",
}: {
  family: FamilyTagData | null;
  onOpen?: (family: FamilyTagData | null) => void;
  className?: string;
}) {
  const name = (family?.tag || family?.name || "FT Official").toUpperCase();
  const theme = familyThemeForLevel(family?.level);

  return (
    <button
      type="button"
      onClick={() => onOpen?.(family)}
      aria-label={`Family ${name}`}
      title={name}
      className={`relative block h-[30px] w-[112px] max-w-full shrink-0 select-none transition-transform active:scale-95 sm:h-[32px] sm:w-[120px] ${className}`}
      style={{ filter: `drop-shadow(${theme.glow})` }}
    >
      <img
        src={familyTagFrame.url}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain"
        style={{ filter: theme.filter, imageRendering: "auto" }}
      />
      {/* Dynamic family DP inside the left medallion */}
      <span className="absolute left-[4.6%] top-[13%] h-[72%] w-[19.5%] overflow-hidden rounded-full">
        {family?.avatar_url ? (
          <img
            src={family.avatar_url}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full rounded-full object-cover object-top"
          />
        ) : (
          <span
            className="grid h-full w-full place-items-center rounded-full bg-[#3b0709] text-[8px] font-black"
            style={{ color: theme.text }}
          >
            {name.slice(0, 1)}
          </span>
        )}
      </span>
      {/* Dynamic family name over the plate */}
      <span
        className="absolute left-[30%] right-[5%] top-1/2 flex -translate-y-1/2 items-center justify-center truncate rounded-full px-1 text-[9px] font-black italic leading-none tracking-wide sm:text-[10px]"
        style={{
          background: theme.plate,
          color: theme.text,
          textShadow: "0 1px 2px rgba(0,0,0,0.6)",
        }}
      >
        <span className="truncate">{name}</span>
      </span>
    </button>
  );
}

