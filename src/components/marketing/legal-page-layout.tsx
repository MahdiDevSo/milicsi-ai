import type { ReactNode } from "react";

import { BrandContainer } from "@/components/brand/brand-container";

interface LegalPageLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

/**
 * Shared layout for Milicsi AI legal pages.
 *
 * Clean typography, readable content width,
 * responsive spacing and global theme support.
 */
export function LegalPageLayout({
  title,
  description,
  children,
}: LegalPageLayoutProps) {
  return (
    <section className="min-h-[65vh] bg-background py-16 sm:py-20 lg:py-24">
      <BrandContainer>
        <div className="mx-auto w-full max-w-3xl">
          {/* Page heading */}
          <header className="border-b border-border pb-8 sm:pb-10">
            <h1 className="font-brand text-3xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-4xl">
              {title}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
              {description}
            </p>
          </header>

          {/* Legal content */}
          <div
            className="
              mt-10 space-y-8
              text-base leading-8 text-foreground/85
              sm:mt-12
              [&_h2]:mt-10
              [&_h2]:text-xl
              [&_h2]:font-semibold
              [&_h2]:tracking-tight
              [&_h2]:text-foreground
              [&_h3]:mt-7
              [&_h3]:text-lg
              [&_h3]:font-semibold
              [&_h3]:text-foreground
              [&_p]:leading-8
              [&_ul]:list-disc
              [&_ul]:space-y-2
              [&_ul]:pl-6
              [&_ol]:list-decimal
              [&_ol]:space-y-2
              [&_ol]:pl-6
              [&_li]:pl-1
              [&_a]:font-medium
              [&_a]:text-foreground
              [&_a]:underline
              [&_a]:underline-offset-4
              [&_a]:decoration-border
              [&_a]:transition-colors
              [&_a:hover]:decoration-foreground
              [&_a:focus-visible]:rounded-sm
              [&_a:focus-visible]:outline-2
              [&_a:focus-visible]:outline-offset-4
              [&_a:focus-visible]:outline-ring
              [&_strong]:font-semibold
              [&_strong]:text-foreground
            "
          >
            {children}
          </div>
        </div>
      </BrandContainer>
    </section>
  );
}
