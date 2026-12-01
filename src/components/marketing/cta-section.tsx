import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { BrandContainer } from "@/components/brand/brand-container";
import { MARKETING } from "@/lib/marketing";

interface AuthCTAProps {
  isAuthenticated: boolean;
}

/**
 * Official Milicsi AI V1 conversion section.
 *
 * Clean editorial design.
 * Authentication-aware CTA.
 * Global Light/Dark theme support.
 */
export function CTASection({ isAuthenticated }: AuthCTAProps) {
  const destination = isAuthenticated
    ? MARKETING.routes.chat
    : MARKETING.routes.signUp;

  const actionLabel = isAuthenticated ? "Open Workspace" : "Get Started";

  return (
    <section
      aria-labelledby="cta-heading"
      className="border-t border-border bg-background py-20 sm:py-24 lg:py-28 dark:bg-brand-navy"
    >
      <BrandContainer>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* CTA content */}
          <div className="lg:col-span-8">
            <h2
              id="cta-heading"
              className="max-w-2xl font-brand text-3xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-4xl lg:text-5xl"
            >
              Start with your next idea.
            </h2>

            <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground dark:text-white/75">
              Chat, generate and edit images in one workspace.
            </p>
          </div>

          {/* Primary action */}
          <div className="flex lg:col-span-4 lg:justify-end">
            <Link
              href={destination}
              className="milicsi-focus inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-green px-7 text-sm font-semibold text-brand-navy transition-colors hover:brightness-95 sm:w-auto"
            >
              {actionLabel}

              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </BrandContainer>
    </section>
  );
}
