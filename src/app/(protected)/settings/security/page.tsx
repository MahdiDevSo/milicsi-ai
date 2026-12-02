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
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-foreground">
          Account Security
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Manage your password, connected accounts, active sessions and account
          security.
        </p>
      </header>

      <SecuritySettings />
    </div>
  );
}
