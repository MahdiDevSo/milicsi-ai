"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

import { ChevronsUpDown, Settings2, UserRound } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SignOutButton } from "@/features/auth/components/sign-out-button";

export interface AppUser {
  name: string;
  email: string;
  image: string | null;
}

interface UserProfileMenuProps {
  user: AppUser;
  collapsed?: boolean;
}

function UserAvatar({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="
        flex size-9 shrink-0 items-center
        justify-center rounded-full
        border border-border bg-surface-muted
        text-xs font-semibold tracking-wide
        text-foreground
      "
    >
      {initials || <UserRound className="size-4" />}
    </span>
  );
}

const linkClasses = `
  flex min-h-10 items-center gap-3
  rounded-lg px-3 text-sm font-medium
  text-foreground transition-colors
  duration-150 hover:bg-surface-muted
  focus-visible:bg-surface-muted
  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-ring
`;

export function UserProfileMenu({
  user,
  collapsed = false,
}: UserProfileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function handleNavigation() {
    setOpen(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={`Account menu for ${user.name}`}
            title={collapsed ? user.name : undefined}
            className={`
              flex min-h-12 w-full min-w-0 items-center
              rounded-xl px-2.5 py-2
              text-left transition-colors
              duration-150 hover:bg-surface-muted
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-ring
              ${collapsed ? "justify-center" : "gap-3"}
            `}
          />
        }
      >
        <UserAvatar name={user.name} />

        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
                {user.name}
              </span>

              <span className="block truncate text-xs text-muted-foreground">
                Personal workspace
              </span>
            </span>

            <ChevronsUpDown
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={8}
        className="
          z-50 w-[min(17rem,calc(100vw-2rem))]
          rounded-xl border border-border
          bg-surface p-1.5 shadow-lg
        "
      >
        <div className="px-3 py-3">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.name}
          </p>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            {user.email}
          </p>
        </div>

        <div className="my-1 border-t border-border" />

        <Link
          href="/settings/profile"
          onClick={handleNavigation}
          aria-current={pathname === "/settings/profile" ? "page" : undefined}
          className={linkClasses}
        >
          <UserRound className="size-4 shrink-0" aria-hidden="true" />
          My Profile
        </Link>

        <Link
          href="/settings"
          onClick={handleNavigation}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={linkClasses}
        >
          <Settings2 className="size-4 shrink-0" aria-hidden="true" />
          Settings
        </Link>

        <div className="my-1 border-t border-border" />

        <SignOutButton appearance="menu" />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
