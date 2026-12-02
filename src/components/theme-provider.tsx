"use client";

import type { ComponentProps } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Global theme context.
 *
 * Prefer reusing an existing provider rather than
 * creating multiple competing theme contexts.
 */
export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      {...props}
      scriptProps={
        typeof window === "undefined"
          ? props.scriptProps
          : { ...props.scriptProps, type: "application/json" }
      }
    >
      {children}
    </NextThemesProvider>
  );
}
