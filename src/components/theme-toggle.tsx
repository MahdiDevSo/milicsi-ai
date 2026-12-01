"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

/**
 * Shared global Light/Dark toggle.
 * Theme persistence is managed by next-themes.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Toggle color theme"
      onClick={toggleTheme}
      className="size-10 shrink-0 rounded-lg"
    >
      <Moon className="size-4 dark:hidden" aria-hidden="true" />

      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
    </Button>
  );
}
