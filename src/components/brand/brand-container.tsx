
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface BrandContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Shared layout container for marketing pages.
 *
 * Reuses the same maximum width and horizontal spacing
 * in the navbar, hero, feature sections, and footer.
 */
export function BrandContainer({
  children,
  className,
}: BrandContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
        className,
      )}
    >
      {children}
    </div>
  );
}
