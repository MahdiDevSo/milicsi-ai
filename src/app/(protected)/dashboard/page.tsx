import type { Metadata } from "next";

import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DashboardStats } from "@/features/dashboard/components/dashboard-stats";
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions";
import { DashboardRecentActivity } from "@/features/dashboard/components/dashboard-recent-activity";

import { getDashboardData } from "@/features/dashboard/services/dashboard.server";

import { requireSettingsSession } from "@/features/settings/server/require-settings-session";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Authenticated Milicsi AI dashboard.
 *
 * Displays only the signed-in user's
 * conversations, images, and edit history.
 */
export default async function DashboardPage() {
  const { user } = await requireSettingsSession();

  const dashboard = await getDashboardData(user.id);

  return (
    <div className="min-h-full min-w-0 bg-background">
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <div className="space-y-9 sm:space-y-11">
          <DashboardHeader name={user.name} />

          <DashboardStats stats={dashboard.stats} />

          <div className="grid min-w-0 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <DashboardRecentActivity activity={dashboard.recentActivity} />
            </div>

            <div className="min-w-0 lg:col-span-5">
              <DashboardQuickActions />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
