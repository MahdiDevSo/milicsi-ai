"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  ArrowLeft,
  LayoutDashboard,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/settings",
    icon: LayoutDashboard,
  },
  {
    label: "Profile",
    href: "/settings/profile",
    icon: UserRound,
  },
  {
    label: "Appearance",
    href: "/settings/appearance",
    icon: Palette,
  },
  {
    label: "AI Preferences",
    href: "/settings/preferences",
    icon: SlidersHorizontal,
  },
  {
    label: "Security",
    href: "/settings/security",
    icon: ShieldCheck,
  },
] as const;

/**
 * Official Milicsi AI settings navigation.
 *
 * Responsive and accessible.
 */
export function SettingsNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Settings navigation" className="space-y-2">
      <Link
        href="/chat"
        className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Chat
      </Link>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isActive
                  ? "bg-surface-muted text-foreground"
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />

              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
