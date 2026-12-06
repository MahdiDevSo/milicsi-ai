"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  ChevronDown,
  ImagePlus,
  LayoutDashboard,
  MessageSquare,
  MessageSquareText,
  Plus,
  WandSparkles,
} from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { ConversationActions } from "./conversation-actions";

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

type SectionKey = "workspace" | "chats" | "images";

const workspaceLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/chat",
    label: "AI Chat",
    icon: MessageSquareText,
  },
] as const;

const imageLinks = [
  {
    href: "/images",
    label: "Create images",
    icon: ImagePlus,
  },
  {
    href: "/images/edit",
    label: "Image Editor",
    icon: WandSparkles,
  },
] as const;

/**
 * Minimal, theme-aware scrollbar.
 */
const scrollbarClasses = `
  min-h-0 flex-1 overflow-x-hidden overflow-y-auto
  overscroll-contain
  [scrollbar-width:thin]
  [scrollbar-color:var(--border)_transparent]
  [&::-webkit-scrollbar]:w-[6px]
  [&::-webkit-scrollbar-track]:bg-transparent
  [&::-webkit-scrollbar-thumb]:rounded-full
  [&::-webkit-scrollbar-thumb]:bg-border
  [&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground/40
`;

function navigationClasses(active: boolean, collapsed: boolean) {
  return `
    relative flex min-h-10 min-w-0 items-center
    rounded-lg px-3 text-sm
    transition-colors duration-150
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-ring
    ${collapsed ? "justify-center" : "gap-3"}
    ${
      active
        ? "bg-surface-muted font-semibold text-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
        : "font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
    }
  `;
}

/**
 * Keep unique conversation IDs as stable React keys.
 *
 * Duplicate or empty IDs receive a temporary
 * rendering key based on their list position.
 *
 * This protects rendering but does not repair
 * invalid conversation IDs in persistent data.
 */
function getConversationKeys(
  conversations: SidebarNavigationProps["conversations"],
): string[] {
  const seen = new Set<string>();

  return conversations.map((chat, index) => {
    const id = chat.id.trim();

    if (id && !seen.has(id)) {
      seen.add(id);
      return `conversation-id:${id}`;
    }

    return `conversation-fallback:${index}`;
  });
}

/**
 * Shared Milicsi AI sidebar navigation.
 *
 * - Fixed New Chat action
 * - Collapsible Workspace, Recent Chats and Image Tools
 * - Independent navigation scrolling
 * - Desktop and mobile support
 * - Existing conversation Rename/Delete functionality
 *
 * Account controls are handled by UserProfileMenu
 * in the parent sidebar.
 */
export function SidebarNavigation({
  collapsed = false,
  onNewChat,
  onNavigate,
  conversations,
  activeChatId,
}: SidebarNavigationProps) {
  const pathname = usePathname();

  const [expandedSections, setExpandedSections] = useState<
    Record<SectionKey, boolean>
  >({
    workspace: true,
    chats: true,
    images: true,
  });

  const currentChatId = pathname.startsWith("/chat/")
    ? pathname.slice("/chat/".length)
    : undefined;

  // Keep React list keys unique without modifying data.
  const conversationKeys = getConversationKeys(conversations);

  function toggleSection(section: SectionKey) {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  }

  function isActiveRoute(href: string) {
    if (href === "/chat") {
      return pathname === "/chat";
    }

    return pathname === href;
  }

  function renderNavigationLink(item: {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
  }) {
    const Icon = item.icon;
    const active = isActiveRoute(item.href);

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          title={collapsed ? item.label : undefined}
          className={navigationClasses(active, collapsed)}
        >
          <Icon
            className="size-[18px] shrink-0"
            strokeWidth={active ? 2 : 1.8}
            aria-hidden="true"
          />

          {!collapsed && <span className="truncate">{item.label}</span>}
        </Link>
      </li>
    );
  }

  function renderSectionHeader(
    section: SectionKey,
    label: string,
    count?: number,
  ) {
    if (collapsed) return null;

    const expanded = expandedSections[section];

    return (
      <button
        type="button"
        onClick={() => toggleSection(section)}
        aria-expanded={expanded}
        aria-controls={`sidebar-section-${section}`}
        className="
          group flex min-h-10 w-full items-center
          justify-between gap-3 rounded-lg
          px-3 text-left text-xs font-semibold
          text-muted-foreground transition-colors
          duration-150 hover:bg-surface-muted
          hover:text-foreground
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-ring
        "
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{label}</span>

          {typeof count === "number" && count > 0 && (
            <span className="text-[11px] font-normal tabular-nums text-muted-foreground">
              {count}
            </span>
          )}
        </span>

        <ChevronDown
          className={`
            size-4 shrink-0
            transition-transform duration-200
            ease-out motion-reduce:transition-none
            ${expanded ? "" : "-rotate-90"}
          `}
          aria-hidden="true"
        />
      </button>
    );
  }

  const newChatButton = (
    <button
      type="button"
      onClick={onNewChat}
      aria-label="New chat"
      className={`
        flex min-h-11 w-full items-center
        justify-center rounded-lg bg-primary
        px-3 text-sm font-semibold
        text-primary-foreground
        transition-opacity duration-150
        hover:opacity-90
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-ring
        ${collapsed ? "" : "gap-2.5"}
      `}
    >
      <Plus
        className="size-[18px] shrink-0"
        strokeWidth={2}
        aria-hidden="true"
      />

      {!collapsed && <span>New chat</span>}
    </button>
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Fixed New Chat action */}
      <div className="z-10 shrink-0 bg-surface px-3 pb-4 pt-4">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger render={newChatButton} />

            <TooltipContent side="right">New chat</TooltipContent>
          </Tooltip>
        ) : (
          newChatButton
        )}
      </div>

      {/* Independently scrollable navigation */}
      <div
        tabIndex={0}
        aria-label="Scrollable sidebar sections"
        className={`${scrollbarClasses} px-3 pb-5 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ring`}
      >
        {/* Workspace */}
        <nav aria-label="Workspace navigation">
          {renderSectionHeader("workspace", "Workspace")}

          <ul
            id="sidebar-section-workspace"
            hidden={!collapsed && !expandedSections.workspace}
            className="mt-1 space-y-1"
          >
            {workspaceLinks.map(renderNavigationLink)}
          </ul>
        </nav>

        {/* Recent Chats */}
        <nav aria-label="Conversation history" className="mt-5">
          {renderSectionHeader("chats", "Recent Chats", conversations.length)}

          <div
            id="sidebar-section-chats"
            hidden={!collapsed && !expandedSections.chats}
            className="mt-1"
          >
            {conversations.length === 0 ? (
              !collapsed && (
                <p className="px-3 py-3 text-xs leading-5 text-muted-foreground">
                  No conversations yet.
                </p>
              )
            ) : (
              <ul className="space-y-1">
                {conversations.map((chat, index) => {
                  const isActive =
                    activeChatId === chat.id ||
                    currentChatId === encodeURIComponent(chat.id);

                  return (
                    <li
                      key={conversationKeys[index]}
                      className={`
                        group relative flex min-w-0
                        items-center rounded-lg
                        transition-colors duration-150
                        hover:bg-surface-muted
                        ${
                          isActive
                            ? "bg-surface-muted before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
                            : ""
                        }
                      `}
                    >
                      <Link
                        href={`/chat/${encodeURIComponent(chat.id)}`}
                        onClick={onNavigate}
                        aria-label={chat.title}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed ? chat.title : undefined}
                        className={`
                          flex min-h-10 min-w-0 flex-1
                          items-center rounded-lg px-3
                          text-sm
                          focus-visible:outline-2
                          focus-visible:outline-offset-2
                          focus-visible:outline-ring
                          ${collapsed ? "justify-center" : "gap-3"}
                          ${
                            isActive
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground group-hover:text-foreground"
                          }
                        `}
                      >
                        <MessageSquare
                          className="size-[17px] shrink-0"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />

                        {!collapsed && (
                          <span className="truncate">{chat.title}</span>
                        )}
                      </Link>

                      {/* Existing Rename/Delete */}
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
          </div>
        </nav>

        {/* Image Tools */}
        <nav aria-label="Image tools navigation" className="mt-5">
          {renderSectionHeader("images", "Image Tools")}

          <ul
            id="sidebar-section-images"
            hidden={!collapsed && !expandedSections.images}
            className="mt-1 space-y-1"
          >
            {imageLinks.map(renderNavigationLink)}
          </ul>
        </nav>
      </div>
    </div>
  );
}
