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
    <nav aria-label="Settings navigation" className="min-w-0 space-y-4">
      <Link
        href="/chat"
        className="group inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft
          className="size-4 shrink-0 transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        Back to Chat
      </Link>

      <div className="hidden px-3 lg:block">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Account settings
        </p>
      </div>

      <div className="flex min-w-0 gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`group relative inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:w-full lg:border-transparent lg:px-3 ${
                isActive
                  ? "border-brand-green/30 bg-brand-green/10 text-foreground lg:border-transparent"
                  : "border-transparent text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {isActive && (
                <span
                  className="absolute inset-y-2 left-0 hidden w-0.5 rounded-full bg-brand-green lg:block"
                  aria-hidden="true"
                />
              )}

              <Icon
                className={`size-4 shrink-0 ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground group-hover:text-foreground"
                }`}
                aria-hidden="true"
              />

              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
