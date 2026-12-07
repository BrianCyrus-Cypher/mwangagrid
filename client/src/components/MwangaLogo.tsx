interface MwangaLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  className?: string;
  light?: boolean;
}

const SIZES = {
  sm: { icon: 28, wordmark: "text-sm" },
  md: { icon: 36, wordmark: "text-base" },
  lg: { icon: 48, wordmark: "text-xl" },
  xl: { icon: 64, wordmark: "text-3xl" },
} as const;

export function MwangaLogo({
  size = "md",
  showWordmark = true,
  className = "",
  light = false,
}: MwangaLogoProps) {
  const s = SIZES[size];
  const textColor = light ? "text-white" : "text-foreground";
  const subColor = light ? "text-white/50" : "text-muted-foreground";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/mwanga-logo-mark.png"
        alt="Mwanga Grid"
        width={s.icon}
        height={s.icon}
        className="h-auto w-auto flex-shrink-0 object-contain drop-shadow-sm"
      />

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-heading font-extrabold tracking-tight ${s.wordmark} ${textColor}`}
          >
            MWANGA
          </span>
          <span
            className={`font-heading font-light tracking-[0.25em] ${s.wordmark === "text-3xl" ? "text-lg" : s.wordmark === "text-xl" ? "text-sm" : "text-[0.65em]"} ${subColor}`}
          >
            GRID
          </span>
        </div>
      )}
    </div>
  );
}
