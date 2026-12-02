import type { Metadata } from "next";

import { AiPreferencesForm } from "@/features/settings/components/ai-preferences-form";
import { requireSettingsSession } from "@/features/settings/server/require-settings-session";
import { getUserPreferences } from "@/features/settings/services/user-preferences.server";

export const metadata: Metadata = {
  title: "AI Preferences",
};

export default async function PreferencesPage() {
  const { user } = await requireSettingsSession();

  const preferences = await getUserPreferences(user.id);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-foreground">
          AI Preferences
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Personalize how Milicsi AI responds to your requests.
        </p>
      </header>

      <AiPreferencesForm
        initialInstructions={preferences.defaultInstructions}
      />
    </div>
  );
}
