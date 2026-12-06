import type { Metadata } from "next";

import { ProfileForm } from "@/features/settings/components/profile-form";
import { requireSettingsSession } from "@/features/settings/server/require-settings-session";

export const metadata: Metadata = {
  title: "Profile Settings",
};

/**
 * Authenticated user profile page.
 */
export default async function ProfilePage() {
  const { user } = await requireSettingsSession();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8 sm:space-y-10">
      {/* Page header */}
      <header className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Account
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Profile
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage your personal account information.
        </p>
      </header>

      {/* Existing profile form */}
      <section aria-label="Profile information" className="min-w-0">
        <ProfileForm
          key={user.id}
          initialName={user.name}
          email={user.email}
          initialImage={user.image ?? null}
        />
      </section>
    </div>
  );
}
