import { MessageSquare, Plus, Sparkles } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarNavigationProps {
  collapsed?: boolean;
  onNewChat: () => void;
}

export function SidebarNavigation({
  collapsed = false,
  onNewChat,
}: SidebarNavigationProps) {
  // Shared styles for the New Chat button
  const newChatClasses = `
    flex min-h-11 w-full items-center rounded-lg
    bg-primary px-3 text-sm font-medium
    text-primary-foreground transition-opacity
    hover:opacity-90 focus-visible:outline-2
    focus-visible:outline-offset-2 focus-visible:outline-ring
    ${collapsed ? "justify-center" : "gap-3"}
  `;

  const newChatButton = (
    <button
      type="button"
      onClick={onNewChat}
      aria-label="New chat"
      className={newChatClasses}
    >
      <Plus size={19} aria-hidden="true" />

      {!collapsed && <span>New chat</span>}
    </button>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* New conversation action */}
      <div className="px-3 pt-5">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger render={newChatButton} />

            <TooltipContent side="right">New chat</TooltipContent>
          </Tooltip>
        ) : (
          newChatButton
        )}
      </div>

      {/* Conversation history placeholder */}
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

      {/* Workspace indicator */}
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
