"use client";

import Link from "next/link";
import { ArrowUpRight, Globe2, Menu } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";

import {
  UserProfileMenu,
  type AppUser,
} from "@/components/layout/user-profile-menu";

import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { SidebarNavigation } from "./sidebar-navigation";

interface ConversationSummary {
  id: string;
  title: string;
}

interface MobileChatSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ConversationSummary[];
  activeChatId?: string;
  onNewChat: () => void;
  user: AppUser;
}

export function MobileChatSidebar({
  open,
  onOpenChange,
  conversations,
  activeChatId,
  onNewChat,
  user,
}: MobileChatSidebarProps) {
  function handleNavigate() {
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label="Open navigation menu"
            className="
              flex size-10 shrink-0 items-center
              justify-center rounded-lg
              text-muted-foreground
              transition-colors duration-150
              hover:bg-surface-muted hover:text-foreground
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-ring
              lg:hidden
            "
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="left"
        className="
          flex h-dvh w-[min(320px,calc(100vw-2rem))]
          max-w-none flex-col gap-0
          overflow-hidden border-r border-line
          bg-surface p-0
        "
      >
        {/* Accessible dialog title */}
        <SheetTitle className="sr-only">Milicsi AI Navigation</SheetTitle>

        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center border-b border-line px-5 pr-14">
          <Link
            href="/chat"
            onClick={handleNavigate}
            aria-label="Milicsi AI, go to Chat"
            className="
              inline-flex min-w-0 items-center rounded-lg
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-ring
            "
          >
            <BrandLogo variant="horizontal" width={150} />
          </Link>
        </div>

        {/* Independent navigation scrolling */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <SidebarNavigation
            collapsed={false}
            conversations={conversations}
            activeChatId={activeChatId}
            onNewChat={onNewChat}
            onNavigate={handleNavigate}
          />
        </div>

        {/* Bottom navigation */}
        <div className="shrink-0 border-t border-line bg-surface px-3 pt-3">
          <Link
            href="/"
            onClick={handleNavigate}
            aria-label="Back to Website"
            className="
              group flex min-h-11 items-center gap-3
              rounded-lg px-3 text-sm font-medium
              text-muted-foreground
              transition-colors duration-150
              hover:bg-surface-muted hover:text-foreground
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-ring
            "
          >
            <Globe2 className="size-[18px] shrink-0" aria-hidden="true" />

            <span className="min-w-0 flex-1 truncate">Back to Website</span>

            <ArrowUpRight
              className="
                size-3.5 shrink-0 opacity-40
                transition-opacity duration-150
                group-hover:opacity-100
              "
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* User profile */}
        <div className="shrink-0 bg-surface p-3">
          <UserProfileMenu user={user} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
