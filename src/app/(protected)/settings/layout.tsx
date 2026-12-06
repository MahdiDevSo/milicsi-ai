import type { ReactNode } from "react";
import type { Metadata } from "next";

import { SettingsNavigation } from "@/features/settings/components/settings-navigation";
import { requireSettingsSession } from "@/features/settings/server/require-settings-session";

export const metadata: Metadata = {
  title: "Settings",
  robots: {
    index: false,
    follow: false,
  },
};

interface SettingsLayoutProps {
  children: ReactNode;
}

/**
 * Settings-specific layout.
 *
 * Global sidebar and header are provided
 * by the parent protected layout.
 */
export default async function SettingsLayout({
  children,
}: SettingsLayoutProps) {
  await requireSettingsSession();

  return (
    <section className="min-h-full min-w-0 bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-9 lg:px-10 lg:py-11">
        {/* Settings page header */}
        <header className="mb-8 border-b border-border pb-7 sm:mb-10 sm:pb-8">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Your Workspace
            </p>

            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Settings
              </h1>

              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                Manage your account, security, appearance, and AI preferences.
              </p>
            </div>
          </div>
        </header>

        {/* Settings navigation and page content */}
        <div className="grid min-w-0 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
          {/* Settings-specific navigation */}
          <aside
            aria-label="Settings sections"
            className="min-w-0 lg:sticky lg:top-6 lg:self-start"
          >
            <SettingsNavigation />
          </aside>

          {/* Active settings page */}
          <main className="min-w-0 pb-10">{children}</main>
        </div>
      </div>
    </section>
  );
}
