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
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8 sm:space-y-10">
      {/* Page header */}
      <header className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Account
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">
            Account Overview
          </h2>
        </div>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          View your account information and manage your profile.
        </p>
      </header>

      {/* Account information */}
      <section
        aria-label="Account information"
        className="overflow-hidden rounded-2xl border border-border bg-surface"
      >
        <div className="flex min-w-0 items-center gap-4 p-5 sm:gap-5 sm:p-7">
          {/* Profile avatar */}
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface-muted">
            <UserRound className="size-6 text-foreground" aria-hidden="true" />
          </div>

          {/* User details */}
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="truncate text-base font-semibold tracking-tight text-foreground">
              {user.name}
            </h3>

            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>

        {/* Profile navigation */}
        <div className="flex items-center justify-between gap-4 border-t border-border bg-surface-muted/40 px-5 py-4 sm:px-7">
          <p className="hidden text-xs text-muted-foreground sm:block">
            Manage your personal account details.
          </p>

          <Link
            href="/settings/profile"
            className="group inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-foreground transition-colors hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Manage Profile
            <ArrowUpRight
              className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
