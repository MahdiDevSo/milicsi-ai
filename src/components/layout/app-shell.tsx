"use client";

import { useState, type ReactNode } from "react";

import { usePathname } from "next/navigation";

import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

export interface AppNavigationOptions {
  collapsed: boolean;
  onNavigate: () => void;
}

interface AppShellProps {
  children: ReactNode;
  renderNavigation: (options: AppNavigationOptions) => ReactNode;
}

export function AppShell({ children, renderNavigation }: AppShellProps) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [previousPathname, setPreviousPathname] = useState(pathname);

  // Close mobile navigation after route changes.
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setMobileOpen(false);
  }

  function closeMobileNavigation() {
    setMobileOpen(false);
  }

  return (
    <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-background text-foreground">
      {/* Desktop persistent navigation */}
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapse={() => {
          setCollapsed((current) => !current);
        }}
        navigation={renderNavigation({
          collapsed,
          onNavigate: () => {},
        })}
      />

      {/* Application content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          mobileNavigation={renderNavigation({
            collapsed: false,
            onNavigate: closeMobileNavigation,
          })}
        />

        {/* The route owns its internal scroll behavior. */}
        <main
          id="app-main-content"
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
