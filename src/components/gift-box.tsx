import { Gift, Sparkle } from "lucide-react";

/**
 * Animated gift box for the room bottom dock.
 * Soft blurred halo orb behind, gentle bob + tilt on the box,
 * periodic shine sweep and floating sparkles.
 */
export function AnimatedGiftBox({
  onClick,
  label = "Gift",
}: {
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label="Open gift panel"
      className="relative flex shrink-0 flex-col items-center gap-1"
    >
      <span className="relative grid h-10 w-10 place-items-center">
        {/* blurred halo orb */}
        <span className="gift-halo pointer-events-none absolute inset-[-9px] rounded-full" />
        {/* rotating aura ring */}
        <span className="gift-aura pointer-events-none absolute inset-[-3px] rounded-full opacity-70" />

        {/* the box */}
        <span className="gift-bob relative grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-black/60 ring-1 ring-pink/60">
          <span className="gift-shine pointer-events-none absolute inset-0" />
          <Gift className="h-[19px] w-[19px] text-pink drop-shadow-[0_0_6px_var(--pink)]" strokeWidth={2.2} />
        </span>

        {/* sparkles */}
        <Sparkle className="gift-spark gift-spark-1 pointer-events-none absolute h-2.5 w-2.5 text-gold" />
        <Sparkle className="gift-spark gift-spark-2 pointer-events-none absolute h-2 w-2 text-pink" />
        <Sparkle className="gift-spark gift-spark-3 pointer-events-none absolute h-[7px] w-[7px] text-cyan" />
      </span>
      <span className="text-[10px] leading-none text-white/70">{label}</span>
    </button>
  );
}
