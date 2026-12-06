"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Globe2,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";

import {
  UserProfileMenu,
  type AppUser,
} from "@/components/layout/user-profile-menu";

import { SidebarNavigation } from "./sidebar-navigation";

interface ConversationSummary {
  id: string;
  title: string;
}

interface ChatSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  conversations: ConversationSummary[];
  activeChatId?: string;
  onNewChat: () => void;
  user: AppUser;
}

export function ChatSidebar({
  collapsed,
  onToggle,
  conversations,
  activeChatId,
  onNewChat,
  user,
}: ChatSidebarProps) {
  return (
    <aside
      aria-label="Main application sidebar"
      className={`
        hidden h-dvh min-h-0 shrink-0
        flex-col overflow-hidden
        border-r border-line bg-surface
        transition-[width] duration-200
        ease-out motion-reduce:transition-none
        lg:flex
        ${collapsed ? "w-[76px]" : "w-[264px]"}
      `}
    >
      {/* Brand header */}
      <div
        className={`
          flex h-[72px] shrink-0 items-center
          border-b border-line px-3
          ${collapsed ? "justify-center" : "justify-between gap-2"}
        `}
      >
        {!collapsed && (
          <div className="flex min-w-0 flex-1 items-center">
            <Link
              href="/chat"
              aria-label="Milicsi AI, go to Chat"
              className="
                inline-flex min-w-0 items-center rounded-lg
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-ring
              "
            >
              <BrandLogo variant="horizontal" width={148} />
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="
            flex size-10 shrink-0 items-center
            justify-center rounded-lg
            text-muted-foreground
            transition-colors duration-150
            hover:bg-surface-muted hover:text-foreground
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-ring
          "
        >
          {collapsed ? (
            <PanelLeftOpen className="size-[19px]" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-[19px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Independent navigation scrolling */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <SidebarNavigation
          collapsed={collapsed}
          conversations={conversations}
          activeChatId={activeChatId}
          onNewChat={onNewChat}
        />
      </div>

      {/* Bottom navigation */}
      <div className="shrink-0 border-t border-line bg-surface px-3 pt-3">
        <Link
          href="/"
          aria-label="Back to Website"
          title="Back to Website"
          className={`
            group flex min-h-10 items-center rounded-lg
            text-sm font-medium text-muted-foreground
            transition-colors duration-150
            hover:bg-surface-muted hover:text-foreground
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-ring
            ${collapsed ? "justify-center px-2" : "gap-3 px-3"}
          `}
        >
          <Globe2 className="size-[18px] shrink-0" aria-hidden="true" />

          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate">Back to Website</span>

              <ArrowUpRight
                className="
                  size-3.5 shrink-0 opacity-40
                  transition-opacity duration-150
                  group-hover:opacity-100
                "
                aria-hidden="true"
              />
            </>
          )}
        </Link>
      </div>

      {/* User profile */}
      <div className="shrink-0 bg-surface p-3">
        <UserProfileMenu user={user} collapsed={collapsed} />
      </div>
    </aside>
  );
}
