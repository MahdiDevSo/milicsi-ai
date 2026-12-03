"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  navigation: ReactNode;
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  navigation,
}: AppSidebarProps) {
  return (
    <aside
      aria-label="Application sidebar"
      className={`
        relative hidden h-full min-h-0 shrink-0
        flex-col border-r border-line bg-surface
        transition-[width] duration-200 ease-out
        lg:flex
        ${collapsed ? "w-[76px]" : "w-[264px]"}
      `}
    >
      {/* Brand and collapse control */}
      <div
        className={`
          flex h-[72px] shrink-0 items-center
          border-b border-line
          ${collapsed ? "justify-center px-2" : "justify-between gap-2 px-4"}
        `}
      >
        <Link
          href="/dashboard"
          aria-label="Milicsi AI Dashboard"
          className="flex min-w-0 shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandLogo
            variant={collapsed ? "icon" : "horizontal"}
            width={collapsed ? 36 : 148}
          />
        </Link>

        {!collapsed && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            aria-expanded={true}
            className="size-9 shrink-0 rounded-lg text-muted-foreground"
          >
            <PanelLeftClose className="size-[18px]" aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Expanded or collapsed shared navigation */}
      <div className="flex min-h-0 flex-1 flex-col">{navigation}</div>

      {collapsed && (
        <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Expand sidebar"
                  aria-expanded={false}
                  onClick={onToggleCollapse}
                  className="size-10 rounded-lg"
                />
              }
            >
              <PanelLeftOpen className="size-[18px]" aria-hidden="true" />
            </TooltipTrigger>

            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}
    </aside>
  );
}
