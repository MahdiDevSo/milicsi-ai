"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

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
        border-r border-line
        bg-surface
        transition-[width] duration-200
        ease-out motion-reduce:transition-none
        lg:flex
        ${collapsed ? "w-[76px]" : "w-[264px]"}
      `}
    >
      {/* Fixed brand header */}
      <div
        className={`
          flex h-[72px] shrink-0 items-center
          border-b border-line px-3
          ${collapsed ? "justify-center" : "justify-between gap-2"}
        `}
      >
        {!collapsed && (
          <div className="flex min-w-0 flex-1 items-center">
            <BrandLogo variant="horizontal" width={148} />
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
            hover:bg-surface-muted
            hover:text-foreground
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

      {/* Fixed bottom user profile */}
      <div className="shrink-0 border-t border-line bg-surface p-3">
        <UserProfileMenu user={user} collapsed={collapsed} />
      </div>
    </aside>
  );
}
