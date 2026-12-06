import type { Metadata } from "next";

import { SecuritySettings } from "@/features/settings/components/security-settings";
import { requireSettingsSession } from "@/features/settings/server/require-settings-session";

export const metadata: Metadata = {
  title: "Account Security",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Protected Milicsi AI security settings page.
 */
export default async function SecurityPage() {
  await requireSettingsSession();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8 sm:space-y-10">
      {/* Page header */}
      <header className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Account
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Account Security
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage your password, connected accounts, active sessions and account
          security.
        </p>
      </header>

      {/* Existing security settings functionality */}
      <section aria-label="Account security settings" className="min-w-0">
        <SecuritySettings />
      </section>
    </div>
  );
}
