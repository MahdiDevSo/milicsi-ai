"use client";

import type { ReactNode } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Menu } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface AppHeaderProps {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  mobileNavigation: ReactNode;
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard";

  if (pathname === "/chat" || pathname.startsWith("/chat/")) {
    return "AI Chat";
  }

  if (pathname === "/images/edit") return "Image Editor";

  if (pathname === "/images") return "Image Generation";

  if (pathname === "/settings/profile") return "Profile";

  if (pathname === "/settings/appearance") {
    return "Appearance";
  }

  if (pathname === "/settings/preferences") {
    return "AI Preferences";
  }

  if (pathname === "/settings/security") {
    return "Security";
  }

  if (pathname === "/settings" || pathname.startsWith("/settings/")) {
    return "Settings";
  }

  return "Workspace";
}

export function AppHeader({
  mobileOpen,
  onMobileOpenChange,
  mobileNavigation,
}: AppHeaderProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="flex h-[64px] shrink-0 items-center justify-between gap-3 border-b border-line bg-background px-4 sm:px-6 lg:h-[72px] lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* Global mobile navigation */}
        <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="size-10 shrink-0 rounded-lg lg:hidden"
              />
            }
          >
            <Menu className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="flex h-full w-72 flex-col gap-0 overflow-hidden border-r border-line bg-surface p-0 sm:max-w-72"
          >
            <SheetHeader className="shrink-0 border-b border-line px-5 py-6 text-left">
              <SheetTitle>
                <Link
                  href="/dashboard"
                  aria-label="Milicsi AI Dashboard"
                  onClick={() => onMobileOpenChange(false)}
                  className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <BrandLogo variant="horizontal" width={148} />
                </Link>
              </SheetTitle>

              <SheetDescription className="pt-1 text-xs text-muted-foreground">
                Your AI workspace
              </SheetDescription>
            </SheetHeader>

            <div className="flex min-h-0 flex-1 flex-col">
              {mobileNavigation}
            </div>
          </SheetContent>
        </Sheet>

        {/* Current location */}
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            Workspace
          </span>

          <span
            aria-hidden="true"
            className="hidden text-muted-foreground sm:inline"
          >
            /
          </span>

          <span className="truncate text-sm font-semibold text-foreground">
            {pageTitle}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
