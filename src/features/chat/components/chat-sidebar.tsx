import Link from "next/link";

import {
  BrainCircuit,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  X,
} from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";

interface ChatSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}

export function ChatSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: ChatSidebarProps) {
  // Hide labels only when desktop sidebar is collapsed.
  const labelClass = collapsed ? "lg:hidden" : "";

  return (
    <aside
      id="chat-sidebar"
      aria-label="Chat navigation"
      className={`
        fixed inset-y-0 left-0 z-50 flex w-72 shrink-0
        flex-col border-r border-line bg-surface
        transition-[transform,width] duration-200
        lg:static lg:translate-x-0
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        ${collapsed ? "lg:w-20" : "lg:w-72"}
      `}
    >
      {/* Brand header */}
      <div
        className={`
          flex min-h-18 items-center gap-2 px-3
          ${
            collapsed
              ? "lg:flex-col lg:justify-center lg:py-3"
              : "justify-between"
          }
        `}
      >
        <Link
          href="/"
          onClick={onCloseMobile}
          aria-label="Garaad AI home"
          className="flex min-w-0 items-center gap-3"
        >
          {/* Brand icon */}
          <span
            className="
              flex size-10 shrink-0 items-center justify-center
              rounded-xl bg-brand-navy text-brand-green
            "
          >
            <BrainCircuit size={22} aria-hidden="true" />
          </span>

          {/* Brand name */}
          <span className={`min-w-0 ${labelClass}`}>
            <span className="block text-sm font-bold tracking-tight text-foreground">
              Garaad AI
            </span>

            <span className="block text-xs text-muted-foreground">
              Intelligent workspace
            </span>
          </span>
        </Link>

        {/* Desktop collapse button */}
        <IconButton
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-controls="chat-sidebar"
          aria-expanded={!collapsed}
          className="hidden lg:inline-flex"
          onClick={onToggleCollapsed}
        >
          {collapsed ? (
            <PanelLeftOpen size={19} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={19} aria-hidden="true" />
          )}
        </IconButton>

        {/* Mobile close button */}
        <IconButton
          aria-label="Close sidebar"
          className="ml-auto lg:hidden"
          onClick={onCloseMobile}
        >
          <X size={20} aria-hidden="true" />
        </IconButton>
      </div>

      {/* New conversation button */}
      <div className="px-3 pt-5">
        <Link
          href="/"
          onClick={onCloseMobile}
          aria-label="New chat"
          title="New chat"
          className="
            flex h-11 items-center gap-3 rounded-control
            bg-surface-muted px-3 font-medium text-foreground
            transition-colors hover:bg-primary/10
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-primary
          "
        >
          <Plus size={20} className="shrink-0" aria-hidden="true" />

          <span className={`text-sm ${labelClass}`}>New chat</span>
        </Link>
      </div>

      {/* Conversation history */}
      <nav
        aria-label="Conversation history"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-7"
      >
        {/* Section title */}
        <p
          className={`
            px-3 text-xs font-semibold uppercase
            tracking-widest text-muted-foreground
            ${labelClass}
          `}
        >
          Conversations
        </p>

        {/* Empty state */}
        <div
          className={`
            mt-4 flex items-start gap-3 px-3
            text-muted-foreground
            ${collapsed ? "lg:justify-center lg:px-0" : ""}
          `}
        >
          <MessageSquare size={18} className="shrink-0" aria-hidden="true" />

          <p
            className={`
              text-xs leading-relaxed
              ${labelClass}
            `}
          >
            Your conversations will appear here.
          </p>
        </div>
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-line p-3">
        <div
          className={`
            flex items-center gap-3 rounded-control
            px-3 py-2
            ${collapsed ? "lg:justify-center lg:px-0" : ""}
          `}
        >
          {/* Workspace avatar */}
          <span
            className="
              flex size-9 shrink-0 items-center justify-center
              rounded-full bg-accent text-sm font-bold
              text-accent-foreground
            "
          >
            G
          </span>

          {/* Workspace label */}
          <div className={`min-w-0 ${labelClass}`}>
            <p className="text-sm font-medium text-foreground">Garaad AI</p>

            <p className="text-xs text-muted-foreground">Workspace preview</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
