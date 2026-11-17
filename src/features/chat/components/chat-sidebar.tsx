import Link from "next/link";
import { BrainCircuit, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { SidebarNavigation } from "./sidebar-navigation";

// Define the desktop sidebar props
interface ChatSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  conversations: {
    id: string;
    title: string;
  }[];
  activeChatId?: string;
}

export function ChatSidebar({
  collapsed,
  onToggle,
  onNewChat,
  conversations,
  activeChatId,
}: ChatSidebarProps) {
  return (
    <aside
      id="desktop-chat-sidebar"
      aria-label="Chat sidebar"
      className={`
        hidden h-full shrink-0 flex-col
        border-r border-line bg-surface
        transition-[width] duration-200
        lg:flex
        ${collapsed ? "w-20" : "w-72"}
      `}
    >
      {/* Sidebar brand header */}
      <div className="flex h-18 shrink-0 items-center justify-between gap-2 px-4">
        <Link
          href="/"
          aria-label="Garaad AI home"
          className="flex min-w-0 items-center gap-3"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-brand-green">
            <BrainCircuit size={22} aria-hidden="true" />
          </span>

          {!collapsed && (
            <span className="min-w-0">
              <span className="block text-sm font-bold text-foreground">
                Garaad AI
              </span>

              <span className="block text-xs text-muted-foreground">
                Intelligent workspace
              </span>
            </span>
          )}
        </Link>

        {/* Collapse button */}
        {!collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Collapse sidebar"
            aria-controls="desktop-chat-sidebar"
            aria-expanded={!collapsed}
            onClick={onToggle}
          >
            <PanelLeftClose size={19} aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Expand button using Base UI render */}
      {collapsed && (
        <div className="px-3 pb-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Expand sidebar"
                  aria-controls="desktop-chat-sidebar"
                  aria-expanded={!collapsed}
                  className="w-full"
                  onClick={onToggle}
                />
              }
            >
              <PanelLeftOpen size={19} aria-hidden="true" />
            </TooltipTrigger>

            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Shared navigation with saved conversations */}
      <SidebarNavigation
        collapsed={collapsed}
        conversations={conversations}
        activeChatId={activeChatId}
        onNewChat={onNewChat}
      />

      {/* Sidebar footer */}
      <div className="border-t border-line p-3">
        <div
          className={`flex items-center rounded-lg px-2 py-2 ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-sm font-bold text-brand-navy">
            G
          </span>

          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Garaad AI</p>

              <p className="text-xs text-muted-foreground">Workspace preview</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
