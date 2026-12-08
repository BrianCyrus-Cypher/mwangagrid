interface MwangaLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  className?: string;
  light?: boolean;
}

const SIZES = {
  sm: { icon: 30, title: "text-sm", sub: "text-[9px]" },
  md: { icon: 36, title: "text-base", sub: "text-[10px]" },
  lg: { icon: 44, title: "text-xl", sub: "text-[11px]" },
  xl: { icon: 56, title: "text-2xl", sub: "text-xs" },
} as const;

export function MwangaLogo({
  size = "md",
  showWordmark = true,
  className = "",
  light = false,
}: MwangaLogoProps) {
  const s = SIZES[size];
  const titleColor = light ? "text-white" : "text-[#07162E]";
  const subColor = light ? "text-[#93C5FD]" : "text-[#2563EB]";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mwanga-mark-grad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#07162E" />
            <stop offset="55%" stopColor="#12346B" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="mwanga-beam-grad" x1="34" y1="18" x2="50" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#mwanga-mark-grad)" />
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="14.5"
          stroke={light ? "#93C5FD" : "#3B82F6"}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M16 44V20L27.5 32L39 20V44"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M39 20H48V32H41.5"
          stroke="url(#mwanga-beam-grad)"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="43" r="3.8" fill="#93C5FD" />
        <circle cx="16" cy="44" r="2.8" fill="#60A5FA" />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-heading font-extrabold tracking-tight ${s.title} ${titleColor}`}
          >
            MWANGA
          </span>
          <span
            className={`font-heading font-semibold tracking-[0.28em] mt-0.5 ${s.sub} ${subColor}`}
          >
            GRID
          </span>
        </div>
      )}
    </div>
  );
}
