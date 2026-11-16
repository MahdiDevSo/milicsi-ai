"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";
import { ChatSidebar } from "./chat-sidebar";
import { ChatWelcome } from "./chat-welcome";

type Theme = "light" | "dark";

export function ChatShell() {
  // Desktop sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Mobile sidebar state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Application theme state
  const [theme, setTheme] = useState<Theme>("light");

  // Restore focus to the menu button after closing.
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Toggle desktop sidebar.
  function toggleSidebar() {
    setSidebarCollapsed((previous) => !previous);
  }

  // Close mobile sidebar and restore keyboard focus.
  function closeMobileSidebar() {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }

  // Toggle light and dark mode.
  function toggleTheme() {
    setTheme((previous) => (previous === "light" ? "dark" : "light"));
  }

  // Handle Escape and prevent background scrolling.
  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div
      data-theme={theme}
      className="
        flex h-dvh overflow-hidden
        bg-background font-sans text-foreground
      "
    >
      {/* Mobile sidebar backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Sidebar */}
      <ChatSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={toggleSidebar}
        onCloseMobile={closeMobileSidebar}
      />

      {/* Main application area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header
          className="
            flex h-18 shrink-0 items-center justify-between
            gap-4 border-b border-line bg-background
            px-4 sm:px-6
          "
        >
          <div className="flex items-center gap-3">
            {/* Mobile navigation toggle */}
            <IconButton
              ref={menuButtonRef}
              aria-label="Open navigation menu"
              aria-controls="chat-sidebar"
              aria-expanded={mobileOpen}
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} aria-hidden="true" />
            </IconButton>

            {/* Workspace title */}
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Garaad AI
              </h2>

              <p className="text-xs text-muted-foreground">
                Your intelligent workspace
              </p>
            </div>
          </div>

          {/* Theme toggle */}
          <IconButton
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            variant="outline"
            onClick={toggleTheme}
          >
            {theme === "light" ? (
              <Moon size={19} aria-hidden="true" />
            ) : (
              <Sun size={19} aria-hidden="true" />
            )}
          </IconButton>
        </header>

        {/* Main chat content */}
        <main
          className="
            flex min-h-0 flex-1 flex-col
            overflow-y-auto bg-background
          "
        >
          <ChatWelcome />
        </main>

        {/* Temporary footer */}
        <footer className="shrink-0 px-4 pb-5 text-center">
          <p className="text-xs text-muted-foreground">
            Garaad AI can make mistakes. Verify important information.
          </p>
        </footer>
      </div>
    </div>
  );
}
