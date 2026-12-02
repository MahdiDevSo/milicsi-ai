"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

/**
 * Shared global theme toggle.
 * Cycles between System, Light, and Dark.
 * Theme persistence is managed by next-themes.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  function toggleTheme() {
    if (theme === "system") {
      setTheme("light");
    } else if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("system");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label="Toggle color theme"
      title="Switch between System, Light and Dark"
      onClick={toggleTheme}
      className="size-10 shrink-0 rounded-lg"
    >
      {theme === "light" ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : theme === "dark" ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : (
        <Monitor className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}
