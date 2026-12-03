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
      <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <header className="mb-8 border-b border-border pb-7 sm:mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Your Workspace
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Manage your account, security, appearance, and AI preferences.
          </p>
        </header>

        <div className="grid min-w-0 gap-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Settings sections" className="min-w-0">
            <SettingsNavigation />
          </aside>

          <div className="min-w-0 pb-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
