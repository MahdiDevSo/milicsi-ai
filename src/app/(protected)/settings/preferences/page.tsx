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
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8 sm:space-y-10">
      {/* Page header */}
      <header className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Personalization
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            AI Preferences
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Personalize how Milicsi AI responds to your requests.
        </p>
      </header>

      {/* Existing AI preferences */}
      <section aria-label="AI response preferences" className="min-w-0">
        <AiPreferencesForm
          initialInstructions={preferences.defaultInstructions}
        />
      </section>
    </div>
  );
}
