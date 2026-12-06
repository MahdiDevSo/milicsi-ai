import type { Metadata } from "next";

import { AppearanceForm } from "@/features/settings/components/appearance-form";
import { requireSettingsSession } from "@/features/settings/server/require-settings-session";
import { getUserPreferences } from "@/features/settings/services/user-preferences.server";

export const metadata: Metadata = {
  title: "Appearance Settings",
};

export default async function AppearancePage() {
  const { user } = await requireSettingsSession();

  const preferences = await getUserPreferences(user.id);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8 sm:space-y-10">
      {/* Page header */}
      <header className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Personalization
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Appearance
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Customize the look of your Milicsi AI workspace.
        </p>
      </header>

      {/* Existing appearance preferences */}
      <section aria-label="Appearance preferences" className="min-w-0">
        <AppearanceForm initialTheme={preferences.theme} />
      </section>
    </div>
  );
}
