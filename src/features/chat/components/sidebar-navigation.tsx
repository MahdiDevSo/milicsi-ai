"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ImagePlus,
  MessageSquare,
  Plus,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { ConversationActions } from "./conversation-actions";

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
  // Detect the current application route
  const pathname = usePathname();
  const isImagesActive = pathname === "/images";
  const isImageEditorActive = pathname === "/images/edit";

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

      {/* Image generation navigation */}
      <div className="px-3 pt-2">
        <Link
          href="/images"
          onClick={onNavigate}
          aria-label="Create images"
          aria-current={isImagesActive ? "page" : undefined}
          title={collapsed ? "Create images" : undefined}
          className={`
            flex min-h-10 items-center gap-3 rounded-lg
            px-3 text-sm transition-colors hover:bg-surface-muted
            ${collapsed ? "justify-center" : ""}
            ${
              isImagesActive
                ? "bg-surface-muted font-medium text-foreground"
                : "text-muted-foreground"
            }
          `}
        >
          <ImagePlus size={19} aria-hidden="true" />

          {!collapsed && <span>Create images</span>}
        </Link>
      </div>

      {/* Image editor navigation */}
      <div className="px-3 pt-2">
        <Link
          href="/images/edit"
          onClick={onNavigate}
          aria-label="Image Editor"
          aria-current={isImageEditorActive ? "page" : undefined}
          title={collapsed ? "Image Editor" : undefined}
          className={`
            flex min-h-10 items-center gap-3 rounded-lg
            px-3 text-sm transition-colors hover:bg-surface-muted
            ${collapsed ? "justify-center" : ""}
            ${
              isImageEditorActive
                ? "bg-surface-muted font-medium text-foreground"
                : "text-muted-foreground"
            }
          `}
        >
          <WandSparkles size={19} className="shrink-0" aria-hidden="true" />

          {!collapsed && <span>Image Editor</span>}
        </Link>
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
            {conversations.map((chat) => {
              const isActive = activeChatId === chat.id;

              return (
                <li
                  key={chat.id}
                  className={`
                    group flex min-w-0 items-center rounded-lg
                    transition-colors hover:bg-surface-muted
                    ${isActive ? "bg-surface-muted" : ""}
                  `}
                >
                  {/* Open conversation */}
                  <Link
                    href={`/chat/${chat.id}`}
                    onClick={onNavigate}
                    aria-label={chat.title}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? chat.title : undefined}
                    className={`
                      flex min-h-10 min-w-0 flex-1 items-center
                      gap-3 rounded-lg px-3 text-sm text-foreground
                      ${collapsed ? "justify-center" : ""}
                    `}
                  >
                    <MessageSquare
                      size={17}
                      className="shrink-0"
                      aria-hidden="true"
                    />

                    {!collapsed && (
                      <span className="truncate">{chat.title}</span>
                    )}
                  </Link>

                  {/* Rename and delete actions */}
                  {!collapsed && (
                    <div className="mr-1 shrink-0">
                      <ConversationActions
                        id={chat.id}
                        title={chat.title}
                        isActive={isActive}
                      />
                    </div>
                  )}
                </li>
              );
            })}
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
