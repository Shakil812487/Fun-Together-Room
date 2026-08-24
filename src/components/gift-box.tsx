import giftBox3d from "@/assets/gift-box-3d.png";

/**
 * Animated 3D gift box for the room bottom dock.
 * Soft blurred halo orb behind, gentle bob + tilt, and a shine sweep.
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
        <span className="gift-halo pointer-events-none absolute inset-[-10px] rounded-full" />

        {/* the 3D box */}
        <span className="gift-bob relative block h-[38px] w-[38px]">
          <img
            src={giftBox3d}
            alt="Gift"
            loading="lazy"
            width={816}
            height={816}
            className="h-full w-full object-contain drop-shadow-[0_0_10px_oklch(0.72_0.22_350/55%)]"
          />
          <span className="gift-shine pointer-events-none absolute inset-0" />
        </span>
      </span>
      <span className="text-[10px] leading-none text-white/70">{label}</span>
    </button>
  );
}
