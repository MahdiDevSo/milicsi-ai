import Link from "next/link";
import { MessageSquare, Plus, Sparkles } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Define the sidebar navigation props
interface SidebarNavigationProps {
  collapsed?: boolean;
  onNewChat: () => void;
  onNavigate?: () => void;
  conversations: {
    id: string;
    title: string;
  }[];
  activeChatId?: string;
}

export function SidebarNavigation({
  collapsed = false,
  onNewChat,
  onNavigate,
  conversations,
  activeChatId,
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

        {conversations.length === 0 ? (
          // Show an empty state when no conversations exist
          !collapsed && (
            <p className="mt-4 px-2 text-xs text-muted-foreground">
              No conversations yet.
            </p>
          )
        ) : (
          // Render conversation history
          <ul className="mt-3 space-y-1">
            {conversations.map((chat) => (
              <li key={chat.id}>
                <Link
                  href={`/chat/${chat.id}`}
                  onClick={onNavigate}
                  aria-label={collapsed ? chat.title : undefined}
                  aria-current={activeChatId === chat.id ? "page" : undefined}
                  title={collapsed ? chat.title : undefined}
                  className={`
                    flex min-h-10 items-center gap-3
                    rounded-lg px-3 text-sm
                    transition-colors hover:bg-surface-muted
                    ${
                      activeChatId === chat.id
                        ? "bg-surface-muted font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                    ${collapsed ? "justify-center" : ""}
                  `}
                >
                  <MessageSquare
                    size={17}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  {!collapsed && <span className="truncate">{chat.title}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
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
