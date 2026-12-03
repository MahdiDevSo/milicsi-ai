"use client";

import { Menu } from "lucide-react";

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
              hover:bg-surface-muted
              hover:text-foreground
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

        {/* Fixed brand */}
        <div className="flex h-16 shrink-0 items-center border-b border-line px-5 pr-14">
          <BrandLogo variant="horizontal" width={150} />
        </div>

        {/* Scrollable navigation */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <SidebarNavigation
            collapsed={false}
            conversations={conversations}
            activeChatId={activeChatId}
            onNewChat={onNewChat}
            onNavigate={handleNavigate}
          />
        </div>

        {/* Fixed bottom user profile */}
        <div className="shrink-0 border-t border-line bg-surface p-3">
          <UserProfileMenu user={user} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
