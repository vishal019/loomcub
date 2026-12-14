import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  invert?: boolean;
  showTagline?: boolean;
}

export function BrandLogo({ className = "", invert = false, showTagline = false }: BrandLogoProps) {
  const color = invert ? "text-[#FAF7F2]" : "text-[#1C1A18]";
  const subColor = invert ? "text-[#D3C7B6]" : "text-[#686159]";

  return (
    <Link href="/" className={`inline-flex flex-col items-start group ${className}`} aria-label="LOOMCUB Home">
      <div className={`flex items-center gap-2.5 ${color}`}>
        {/* Bespoke minimal woven loom & cub ear emblem */}
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <circle cx="9.5" cy="9.5" r="3.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="22.5" cy="9.5" r="3.5" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="10" width="20" height="16" rx="8" fill="#FAF7F2" fillOpacity={invert ? "0.1" : "1"} stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 16.5V19.5M16 15V21M20 16.5V19.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M11 18H21" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="font-serif text-[22px] sm:text-[25px] font-semibold tracking-[0.22em] uppercase leading-none">
          LOOMCUB
        </span>
      </div>
      {showTagline && (
        <span className={`text-[10px] tracking-[0.26em] uppercase mt-1 ${subColor}`}>
          Little Styles · Big Adventures
        </span>
      )}
    </Link>
  );
}
