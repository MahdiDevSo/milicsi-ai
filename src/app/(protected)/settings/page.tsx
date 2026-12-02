import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, UserRound } from "lucide-react";

import { requireSettingsSession } from "@/features/settings/server/require-settings-session";

export const metadata: Metadata = {
  title: "Account Overview",
};

/**
 * Milicsi AI settings overview.
 */
export default async function SettingsPage() {
  const { user } = await requireSettingsSession();

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-foreground">
          Account Overview
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          View your account information and manage your profile.
        </p>
      </header>

      <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-muted">
            <UserRound className="size-5 text-foreground" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-foreground">
              {user.name}
            </h3>

            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <Link
            href="/settings/profile"
            className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Manage Profile
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
