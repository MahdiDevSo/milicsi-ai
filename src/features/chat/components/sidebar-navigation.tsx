import Link from "next/link";
import { MessageSquare, Plus, Sparkles } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarNavigationProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNavigation({
  collapsed = false,
  onNavigate,
}: SidebarNavigationProps) {
  // Shared styles for the New Chat link
  const newChatClasses = `
    flex min-h-11 items-center rounded-lg
    bg-primary px-3 text-sm font-medium
    text-primary-foreground
    transition-colors hover:opacity-90
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-ring
    ${collapsed ? "justify-center" : "gap-3"}
  `;

  // Reusable New Chat link
  const newChatLink = (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label="New chat"
      className={newChatClasses}
    >
      <Plus size={19} aria-hidden="true" />

      {!collapsed && <span>New chat</span>}
    </Link>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* New chat navigation */}
      <div className="px-3 pt-5">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger render={newChatLink} />

            <TooltipContent side="right">New chat</TooltipContent>
          </Tooltip>
        ) : (
          newChatLink
        )}
      </div>

      {/* Conversation history */}
      <nav
        aria-label="Conversation history"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-7"
      >
        {!collapsed && (
          <h2 className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Conversations
          </h2>
        )}

        <div
          className={`mt-4 flex text-muted-foreground ${
            collapsed ? "justify-center" : "items-start gap-3 px-2"
          }`}
        >
          <MessageSquare size={19} className="shrink-0" aria-hidden="true" />

          {!collapsed && (
            <p className="text-xs leading-5">
              Your conversations will appear here.
            </p>
          )}
        </div>
      </nav>

      {/* Workspace feature indicator */}
      <div className="border-t border-line px-3 py-4">
        <div
          className={`flex items-center text-muted-foreground ${
            collapsed ? "justify-center" : "gap-3 px-2"
          }`}
        >
          <Sparkles size={19} aria-hidden="true" />

          {!collapsed && <span className="text-xs">AI-powered workspace</span>}
        </div>
      </div>
    </div>
  );
}
