import Image from "next/image";
import Link from "next/link";

import { BRAND, type BrandLogoMode } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: BrandLogoMode;
  href?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Reusable official Milicsi AI logo.
 *
 * - Automatically switches between light and dark logos.
 * - Supports all official brand logo variants.
 * - Supports linked and non-linked usage.
 * - Preserves original brand artwork.
 */
export function BrandLogo({
  variant = "horizontal",
  href,
  width,
  height,
  className,
  priority = false,
}: BrandLogoProps) {
  const isIcon = variant === "icon" || variant === "appIcon";

  const logoWidth = width ?? (isIcon ? 40 : 160);

  const logoHeight =
    height ?? (isIcon ? logoWidth : Math.round(logoWidth * 0.3));

  // Linked logos use the Link's accessible name.
  const alt = href ? "" : BRAND.name;

  const image = (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      {variant === "horizontal" ? (
        <>
          {/* Light theme logo */}
          <Image
            src={BRAND.logos.primary}
            alt={alt}
            width={logoWidth}
            height={logoHeight}
            priority={priority}
            unoptimized
            className="block h-auto object-contain dark:hidden"
          />

          {/* Dark theme logo */}
          <Image
            src={BRAND.logos.dark}
            alt={alt}
            width={logoWidth}
            height={logoHeight}
            priority={priority}
            unoptimized
            className="hidden h-auto object-contain dark:block"
          />
        </>
      ) : (
        /* Other official logo variants */
        <Image
          src={BRAND.logos[variant]}
          alt={alt}
          width={logoWidth}
          height={logoHeight}
          priority={priority}
          unoptimized={variant !== "appIcon"}
          className="block h-auto object-contain"
        />
      )}
    </span>
  );

  // Render without navigation if href is not provided.
  if (!href) {
    return image;
  }

  // Render a linked logo.
  return (
    <Link
      href={href}
      aria-label={`${BRAND.name} home`}
      className="milicsi-focus inline-flex items-center rounded-md"
    >
      {image}
    </Link>
  );
}
