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
 * Protected Milicsi AI settings layout.
 */
export default async function SettingsLayout({
  children,
}: SettingsLayoutProps) {
  await requireSettingsSession();

  return (
    <section className="min-h-full bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your account and Milicsi AI preferences.
          </p>
        </header>

        <div className="grid min-w-0 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <aside className="min-w-0">
            <SettingsNavigation />
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}
