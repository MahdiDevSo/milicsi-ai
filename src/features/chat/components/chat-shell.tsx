"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import type { UIMessage } from "ai";
import { Moon, Sun } from "lucide-react";

// Reusable shadcn/ui components
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";

// Auth feature component
import { SignOutButton } from "@/features/auth/components/sign-out-button";

// Chat feature components
import { ChatSidebar } from "./chat-sidebar";
import { MobileChatSidebar } from "./mobile-chat-sidebar";
import { ChatWorkspace } from "./chat-workspace";

// Define the data required by the shared application shell
interface ChatShellProps {
  chatId?: string;
  initialMessages?: UIMessage[];
  conversations: {
    id: string;
    title: string;
  }[];
  children?: ReactNode;
}

export function ChatShell({
  chatId,
  initialMessages,
  conversations,
  children,
}: ChatShellProps) {
  const router = useRouter();

  // Use the global theme provider.
  const { resolvedTheme, setTheme } = useTheme();

  // Desktop sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Mobile sidebar state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Toggle desktop sidebar
  function toggleSidebar() {
    setSidebarCollapsed((previous) => !previous);
  }

  // Toggle the global application theme.
  function toggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  // Create a new conversation in the database
  async function handleNewChat() {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to create conversation");
      }

      const data: { id: string } = await response.json();

      // Close the mobile sidebar
      setMobileOpen(false);

      // Open the newly created conversation
      router.push(`/chat/${data.id}`);

      // Refresh server-side conversation data
      router.refresh();
    } catch {
      // TODO: Replace with a visible toast notification
      console.error("Could not create a new chat.");
    }
  }

  return (
    <TooltipProvider>
      {/* Main application layout without document scrolling */}
      <div className="app-shell flex h-dvh min-h-0 w-full min-w-0 overflow-hidden bg-background font-sans text-foreground">
        {/* Desktop collapsible sidebar */}
        <ChatSidebar
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          conversations={conversations}
          activeChatId={chatId}
          onNewChat={handleNewChat}
        />

        {/* Main application area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Fixed application header */}
          <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-background px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile navigation using shadcn Sheet */}
              <MobileChatSidebar
                open={mobileOpen}
                onOpenChange={setMobileOpen}
                conversations={conversations}
                activeChatId={chatId}
                onNewChat={handleNewChat}
              />

              {/* Workspace title */}
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-foreground">
                  Milicsi AI
                </h2>

                <p className="truncate text-xs text-muted-foreground">
                  Your intelligent workspace
                </p>
              </div>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2">
              {/* Sign out */}
              <SignOutButton />

              {/* Global theme switcher */}
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Toggle color theme"
                onClick={toggleTheme}
                className="size-9 shrink-0 rounded-lg"
              >
                {/* Light mode icon */}
                <Moon
                  size={19}
                  aria-hidden="true"
                  className="block dark:hidden"
                />

                {/* Dark mode icon */}
                <Sun
                  size={19}
                  aria-hidden="true"
                  className="hidden dark:block"
                />
              </Button>
            </div>
          </header>

          {/* Workspace manages its own scrolling */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {children ??
              (chatId ? (
                <ChatWorkspace
                  key={chatId}
                  chatId={chatId}
                  initialMessages={initialMessages ?? []}
                />
              ) : null)}
          </main>

          {/* Fixed application footer */}
          <footer className="shrink-0 border-t border-line bg-background px-4 py-2 text-center">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Milicsi AI can make mistakes. Verify important information.
            </p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}
