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
      <svg
        viewBox="0 0 200 200"
        width={s.icon}
        height={s.icon}
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-sm flex-shrink-0"
        role="img"
        aria-label="Mwanga Grid"
      >
        <defs>
          <linearGradient id="mwangaMark" x1="18" y1="18" x2="182" y2="182">
            <stop stopColor="#2878F0" />
            <stop offset="0.58" stopColor="#5367F5" />
            <stop offset="1" stopColor="#865CE8" />
          </linearGradient>
          <linearGradient id="mwangaSun" x1="55" y1="45" x2="145" y2="145">
            <stop stopColor="#FFD166" />
            <stop offset="1" stopColor="#F2A940" />
          </linearGradient>
        </defs>
        <rect
          x="10"
          y="10"
          width="180"
          height="180"
          rx="52"
          fill="#071122"
          stroke="url(#mwangaMark)"
          strokeWidth="9"
        />
        <circle cx="100" cy="92" r="34" fill="url(#mwangaSun)" />
        <g stroke="#FFE8A3" strokeWidth="8" strokeLinecap="round">
          <path d="M100 31v18M100 135v18M39 92h18M143 92h18" />
          <path d="m57 49 13 13M130 122l13 13M143 49l-13 13M70 122l-13 13" />
        </g>
        <g
          stroke="#86C440"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M100 92v48M100 140 62 163M100 140l38 23" />
        </g>
        <g fill="#86C440" stroke="#071122" strokeWidth="4">
          <circle cx="100" cy="92" r="9" />
          <circle cx="62" cy="163" r="9" />
          <circle cx="138" cy="163" r="9" />
        </g>
        <path
          d="M48 177h104"
          stroke="#fff"
          strokeOpacity=".18"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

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
