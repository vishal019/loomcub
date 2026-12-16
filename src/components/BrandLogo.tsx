import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  /** Kept for compatibility with existing component usages. */
  invert?: boolean;
  /** The supplied logo already includes the “WEAR YOUR STORY” tagline. */
  showTagline?: boolean;
}

export function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center ${className}`}
      aria-label="LOOMCUB Home"
    >
      <Image
        src="/loomcub-logo.webp"
        alt="LOOMCUB — Wear Your Story"
        width={600}
        height={200}
        priority
        className="block h-auto w-[130px] max-w-full object-contain sm:w-[150px] md:w-[170px] lg:w-[185px] xl:w-[210px] 2xl:w-[230px]"
        sizes="(max-width: 639px) 130px, (max-width: 767px) 150px, (max-width: 1023px) 170px, (max-width: 1279px) 185px, (max-width: 1535px) 210px, 230px"
      />
    </Link>
  );
}
