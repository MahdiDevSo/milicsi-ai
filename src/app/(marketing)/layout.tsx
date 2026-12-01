import type { ReactNode } from "react";

import { MarketingHeader } from "@/components/marketing/marketing-header";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

import { getMarketingSession } from "@/features/auth/server/marketing-session";

/**
 * Shared layout for public marketing pages.
 *
 * Authentication determines the primary CTA.
 */
export default async function MarketingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getMarketingSession();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-brand-green px-4 py-3 font-semibold text-brand-navy focus:not-sr-only"
      >
        Skip to main content
      </a>

      <MarketingHeader isAuthenticated={Boolean(session)} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <MarketingFooter />
    </div>
  );
}
