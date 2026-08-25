import giftBox3d from "@/assets/gift-box-3d.png";

/** Animated 3D gift box suspended inside a soft glass bubble. */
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
      <span className="gift-bubble relative grid h-[60px] w-[60px] place-items-center rounded-full">
        <span className="gift-bubble-glow pointer-events-none absolute inset-[3px] rounded-full" />

        {/* the 3D box */}
        <span className="gift-bob relative block h-[47px] w-[47px]">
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
