import type { CSSProperties } from "react";
import { NAME_STYLES } from "@/lib/name-styles";

/** Animated gradient nickname. Falls back to plain text when no style. */
export function StylishName({ name, styleId, className = "" }: { name: string; styleId?: string | null; className?: string }) {
  const s = NAME_STYLES.find((x) => x.id === styleId);
  if (!s) return <span className={className}>{name}</span>;
  const style = { "--ns-grad": `linear-gradient(90deg, ${s.colors.join(", ")})`, "--ns-glow": s.colors[Math.floor(s.colors.length / 2)] } as CSSProperties;
  return (
    <span className={`stylish-name ${s.fire ? "stylish-name--fire" : ""} ${className}`} style={style} data-text={name}>
      {name}
    </span>
  );
}
