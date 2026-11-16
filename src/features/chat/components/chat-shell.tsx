"use client";

import { useEffect, useState } from "react";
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

type Theme = "light" | "dark";

export function ChatShell() {
  // Desktop sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Mobile sidebar state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Application theme state
  const [theme, setTheme] = useState<Theme>("light");

  // Unique identity for the active local workspace
  const [chatKey, setChatKey] = useState(0);

  // Apply theme to the HTML root, including portal components
  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  // Toggle desktop sidebar
  function toggleSidebar() {
    setSidebarCollapsed((previous) => !previous);
  }

  // Toggle light and dark themes
  function toggleTheme() {
    setTheme((previous) => (previous === "light" ? "dark" : "light"));
  }

  // Start a fresh local conversation
  function handleNewChat() {
    setChatKey((previous) => previous + 1);
    setMobileOpen(false);
  }

  return (
    <TooltipProvider>
      {/* Main application layout */}
      <div className="flex h-dvh overflow-hidden bg-background font-sans text-foreground">
        {/* Desktop collapsible sidebar */}
        <ChatSidebar
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          onNewChat={handleNewChat}
        />

        {/* Main application area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Application header */}
          <header className="flex h-18 shrink-0 items-center justify-between border-b border-line bg-background px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile navigation using shadcn Sheet */}
              <MobileChatSidebar
                open={mobileOpen}
                onOpenChange={setMobileOpen}
                onNewChat={handleNewChat}
              />

              {/* Workspace title */}
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-foreground">
                  Garaad AI
                </h2>

                <p className="text-xs text-muted-foreground">
                  Your intelligent workspace
                </p>
              </div>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2">
              {/* Sign out */}
              <SignOutButton />

              {/* Theme switcher */}
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={
                  theme === "light"
                    ? "Switch to dark mode"
                    : "Switch to light mode"
                }
                aria-pressed={theme === "dark"}
                onClick={toggleTheme}
              >
                {theme === "light" ? (
                  <Moon size={19} aria-hidden="true" />
                ) : (
                  <Sun size={19} aria-hidden="true" />
                )}
              </Button>
            </div>
          </header>

          {/* Chat workspace */}
          <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <ChatWorkspace key={chatKey} />
          </main>

          {/* Application footer */}
          <footer className="shrink-0 px-4 pb-3 text-center">
            <p className="text-xs text-muted-foreground">
              Garaad AI can make mistakes. Verify important information.
            </p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}
