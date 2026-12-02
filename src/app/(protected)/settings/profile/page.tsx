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
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-foreground">Profile</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage your personal account information.
        </p>
      </header>

      <ProfileForm key={user.id} initialName={user.name} email={user.email} />
    </div>
  );
}
