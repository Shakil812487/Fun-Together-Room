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
      <span className="relative grid h-[60px] w-[60px] place-items-center">
        {/* blurred halo orb */}
        <span className="gift-halo pointer-events-none absolute inset-[-12px] rounded-full" />

        {/* red glowing outline ring */}
        <span className="gift-ring pointer-events-none absolute inset-0 rounded-full" />

        {/* the 3D box */}
        <span className="gift-bob relative block h-[46px] w-[46px]">
          <img
            src={giftBox3d}
            alt="Gift"
            loading="lazy"
            width={816}
            height={816}
            className="h-full w-full object-contain drop-shadow-[0_0_10px_oklch(0.62_0.25_25/60%)]"
          />
        </span>
      </span>

      <span className="text-[10px] leading-none text-white/70">{label}</span>
    </button>
  );
}
