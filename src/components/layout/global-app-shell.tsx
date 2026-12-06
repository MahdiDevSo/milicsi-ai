"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";

import { UserAvatar } from "@/components/layout/user-avatar";
import { type AppUser } from "@/components/layout/user-profile-menu";

import { ChatSidebar } from "@/features/chat/components/chat-sidebar";
import { MobileChatSidebar } from "@/features/chat/components/mobile-chat-sidebar";

interface ConversationSummary {
  id: string;
  title: string;
}

interface GlobalAppShellProps {
  children: ReactNode;
  conversations: ConversationSummary[];
  user: AppUser;
}

type ThemeMode = "system" | "light" | "dark";

// Provide a hydration-safe client snapshot.
function subscribeToHydration() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function isConversationSummary(value: unknown): value is ConversationSummary {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string"
  );
}

function parseConversationList(value: unknown): ConversationSummary[] | null {
  let items: unknown = value;

  if (typeof value === "object" && value !== null && "conversations" in value) {
    items = value.conversations;
  }

  if (!Array.isArray(items) || !items.every(isConversationSummary)) {
    return null;
  }

  return items;
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") {
    return "Dashboard";
  }

  if (pathname === "/chat" || pathname.startsWith("/chat/")) {
    return "AI Chat";
  }

  if (pathname === "/images/edit") {
    return "Image Editor";
  }

  if (pathname === "/images") {
    return "Image Generation";
  }

  if (pathname === "/settings/profile") {
    return "Profile";
  }

  if (pathname === "/settings/appearance") {
    return "Appearance";
  }

  if (pathname === "/settings/preferences") {
    return "AI Preferences";
  }

  if (pathname === "/settings/security") {
    return "Security";
  }

  if (pathname === "/settings" || pathname.startsWith("/settings/")) {
    return "Settings";
  }

  return "Workspace";
}

export function GlobalAppShell({
  children,
  conversations: initialConversations,
  user,
}: GlobalAppShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { theme, setTheme } = useTheme();

  // Avoid theme hydration mismatches.
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  const [previousPathname, setPreviousPathname] = useState(pathname);

  const [conversations, setConversations] =
    useState<ConversationSummary[]>(initialConversations);

  // Close mobile sidebar after navigation.
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setMobileOpen(false);
  }

  const isChatRoute = pathname === "/chat" || pathname.startsWith("/chat/");

  const activeChatId = pathname.startsWith("/chat/")
    ? decodeURIComponent(pathname.slice("/chat/".length))
    : undefined;

  const pageTitle = getPageTitle(pathname);

  const currentTheme: ThemeMode =
    theme === "light" || theme === "dark" ? theme : "system";

  function toggleTheme() {
    const nextTheme: Record<ThemeMode, ThemeMode> = {
      system: "light",
      light: "dark",
      dark: "system",
    };

    setTheme(nextTheme[currentTheme]);
  }

  // Fetch saved conversation summaries.
  const refreshConversations = useCallback((signal?: AbortSignal) => {
    return fetch("/api/conversations", {
      method: "GET",
      cache: "no-store",
      signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        const data: unknown = await response.json();

        return parseConversationList(data);
      })
      .then((nextConversations) => {
        if (nextConversations && !signal?.aborted) {
          setConversations(nextConversations);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Unable to refresh conversations.");
      });
  }, []);

  // Refresh conversations after route changes.
  useEffect(() => {
    const controller = new AbortController();

    void refreshConversations(controller.signal);

    return () => {
      controller.abort();
    };
  }, [pathname, refreshConversations]);

  // Refresh after conversation updates.
  useEffect(() => {
    function handleConversationChange() {
      void refreshConversations();
    }

    window.addEventListener(
      "milicsi:conversations-changed",
      handleConversationChange,
    );

    return () => {
      window.removeEventListener(
        "milicsi:conversations-changed",
        handleConversationChange,
      );
    };
  }, [refreshConversations]);

  // Preserve the existing New Chat API.
  async function handleNewChat() {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to create conversation");
      }

      const data: { id: string } = await response.json();

      setMobileOpen(false);

      router.push(`/chat/${encodeURIComponent(data.id)}`);

      router.refresh();

      void refreshConversations();
    } catch {
      console.error("Could not create a new chat.");
    }
  }

  function toggleSidebar() {
    setSidebarCollapsed((previous) => !previous);
  }

  return (
    <TooltipProvider>
      <div className="flex h-dvh min-h-0 w-full min-w-0 overflow-hidden bg-background font-sans text-foreground">
        {/* Persistent desktop sidebar */}
        <ChatSidebar
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          conversations={conversations}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          user={user}
        />

        {/* Main application column */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Global header */}
          <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-background px-4 sm:px-6 lg:h-[72px] lg:px-8">
            {/* Page title */}
            <div className="flex min-w-0 items-center gap-3">
              <MobileChatSidebar
                open={mobileOpen}
                onOpenChange={setMobileOpen}
                conversations={conversations}
                activeChatId={activeChatId}
                onNewChat={handleNewChat}
                user={user}
              />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {pageTitle}
                </p>

                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  Milicsi AI Workspace
                </p>
              </div>
            </div>

            {/* Theme and user profile */}
            <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={
                  mounted
                    ? `Theme: ${currentTheme}. Switch theme`
                    : "Change color theme"
                }
                title={
                  mounted ? `Theme: ${currentTheme}` : "Change color theme"
                }
                onClick={toggleTheme}
                disabled={!mounted}
                className="size-10 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
              >
                {!mounted || currentTheme === "system" ? (
                  <Monitor className="size-[18px]" aria-hidden="true" />
                ) : currentTheme === "light" ? (
                  <Sun className="size-[18px]" aria-hidden="true" />
                ) : (
                  <Moon className="size-[18px]" aria-hidden="true" />
                )}
              </Button>

              <span
                aria-hidden="true"
                className="hidden h-6 w-px bg-border sm:block"
              />

              {/* Profile avatar and user name */}
              <div className="flex min-w-0 items-center gap-2.5">
                <UserAvatar
                  key={user.image ?? "initials"}
                  name={user.name}
                  image={user.image}
                />

                <span
                  title={user.name}
                  className="hidden max-w-28 truncate text-sm font-medium text-foreground sm:block sm:max-w-40"
                >
                  {user.name}
                </span>
              </div>
            </div>
          </header>

          {/* Independent page scrolling */}
          <main
            id="app-main-content"
            tabIndex={-1}
            className={`min-h-0 min-w-0 flex-1 ${
              isChatRoute
                ? "flex flex-col overflow-hidden"
                : "overflow-y-auto overscroll-contain"
            }`}
          >
            {children}
          </main>

          {/* Chat-only footer */}
          {isChatRoute && (
            <footer className="shrink-0 border-t border-line bg-background px-4 py-2 text-center">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Milicsi AI can make mistakes. Verify important information.
              </p>
            </footer>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
