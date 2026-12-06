"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

function subscribe() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

/**
 * Shared global theme toggle.
 * Cycles between System, Light, and Dark.
 * Theme persistence is managed by next-themes.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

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
      disabled={!mounted}
      className="size-10 shrink-0 rounded-lg"
    >
      {!mounted ? (
        <Monitor className="size-4" aria-hidden="true" />
      ) : theme === "light" ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : theme === "dark" ? (
        <Moon className="size-4" aria-hidden="true" />
      ) : (
        <Monitor className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}
