"use client";

import Link from "next/link";
import { BrainCircuit, Menu } from "lucide-react";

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

interface MobileChatSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewChat: () => void;
}

export function MobileChatSidebar({
  open,
  onOpenChange,
  onNewChat,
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
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-brand-green">
                <BrainCircuit size={22} aria-hidden="true" />
              </span>

              <span className="text-base font-bold text-foreground">
                Garaad AI
              </span>
            </Link>
          </SheetTitle>

          <SheetDescription className="text-xs">
            Your intelligent workspace
          </SheetDescription>
        </SheetHeader>

        {/* Shared navigation with New Chat action */}
        <SidebarNavigation
          onNewChat={() => {
            onNewChat();
            onOpenChange(false);
          }}
        />

        {/* Mobile footer */}
        <div className="border-t border-line p-4">
          <p className="text-xs text-muted-foreground">Garaad AI Workspace</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
