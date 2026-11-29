"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { SidebarNavigation } from "./sidebar-navigation";

// Define the mobile sidebar props
interface MobileChatSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewChat: () => void;
  conversations: {
    id: string;
    title: string;
  }[];
  activeChatId?: string;
}

export function MobileChatSidebar({
  open,
  onOpenChange,
  onNewChat,
  conversations,
  activeChatId,
}: MobileChatSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {/* Mobile menu trigger using Base UI render */}
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="lg:hidden"
          />
        }
      >
        <Menu size={21} aria-hidden="true" />
      </SheetTrigger>

      {/* Mobile sidebar panel */}
      <SheetContent
        side="left"
        className="flex w-72 flex-col gap-0 bg-surface p-0 sm:max-w-72"
      >
        <SheetHeader className="border-b border-line px-4 py-5 text-left">
          {/* Accessible Sheet title */}
          <SheetTitle>
            <Link
              href="/"
              aria-label="Milicsi AI home"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3"
            >
              <BrandLogo variant="horizontal" width={155} />
            </Link>
          </SheetTitle>

          <SheetDescription className="text-xs">
            Your intelligent workspace
          </SheetDescription>
        </SheetHeader>

        {/* Shared navigation with saved conversations */}
        <SidebarNavigation
          conversations={conversations}
          activeChatId={activeChatId}
          onNewChat={onNewChat}
          onNavigate={() => onOpenChange(false)}
        />

        {/* Mobile footer */}
        <div className="border-t border-line p-4">
          <p className="text-xs text-muted-foreground">Milicsi AI Workspace</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
