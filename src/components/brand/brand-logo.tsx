
import Image from "next/image";

interface BrandLogoProps {
  variant?: "horizontal" | "icon";
  width?: number;
  className?: string;
}

export function BrandLogo({
  variant = "horizontal",
  width = 160,
  className = "",
}: BrandLogoProps) {
  // Compact logo for collapsed sidebar.
  if (variant === "icon") {
    return (
      <Image
        src="/brand/icon-only.svg"
        alt="Milicsi AI"
        width={40}
        height={40}
        className={className}
        priority
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center ${className}`}
    >
      {/* Light theme logo */}
      <Image
        src="/brand/primary-horizontal.svg"
        alt="Milicsi AI"
        width={width}
        height={Math.round(width * 0.3)}
        className="brand-logo-light h-auto"
        priority
      />

      {/* Dark theme logo */}
      <Image
        src="/brand/dark-transparent.svg"
        alt="Milicsi AI"
        width={width}
        height={Math.round(width * 0.3)}
        className="brand-logo-dark hidden h-auto"
        priority
      />
    </span>
  );
}
