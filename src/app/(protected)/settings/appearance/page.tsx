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
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-foreground">Appearance</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Customize the look of your Milicsi AI workspace.
        </p>
      </header>

      <AppearanceForm initialTheme={preferences.theme} />
    </div>
  );
}
