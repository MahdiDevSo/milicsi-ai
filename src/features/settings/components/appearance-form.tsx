"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useTheme } from "next-themes";
import { Check, Laptop, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ThemePreference } from "../schemas/preferences.schema";

interface AppearanceFormProps {
  initialTheme: ThemePreference;
}

const themes = [
  {
    value: "light",
    label: "Light",
    description: "Always use light mode.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use dark mode.",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Follow your device settings.",
    icon: Laptop,
  },
] as const;

export function AppearanceForm({ initialTheme }: AppearanceFormProps) {
  const { theme, setTheme } = useTheme();

  const [savedTheme, setSavedTheme] = useState<ThemePreference>(initialTheme);

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Use the browser theme as the active theme.
  const selectedTheme: ThemePreference =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : initialTheme;

  const hasChanges = selectedTheme !== savedTheme;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasChanges || isPending) return;

    setIsPending(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/settings/preferences", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "appearance",
          theme: selectedTheme,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save appearance.");
      }

      setTheme(selectedTheme);
      setSavedTheme(selectedTheme);
      setSuccess("Appearance updated successfully.");
    } catch {
      setError("Unable to save appearance. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <fieldset disabled={isPending}>
          <legend className="text-base font-semibold tracking-tight text-foreground">
            Theme preference
          </legend>

          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Choose how Milicsi AI looks on your device.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {themes.map((option) => {
              const Icon = option.icon;
              const selected = selectedTheme === option.value;

              return (
                <label
                  key={option.value}
                  className={`group relative flex min-h-44 cursor-pointer flex-col justify-between gap-5 rounded-xl border p-4 transition-colors duration-150 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring ${
                    selected
                      ? "border-brand-green bg-brand-green/5"
                      : "border-border bg-background hover:border-ring hover:bg-surface-muted/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={option.value}
                    checked={selected}
                    onChange={() => {
                      // Apply immediately without page refresh.
                      setTheme(option.value);

                      setError("");
                      setSuccess("");
                    }}
                    className="sr-only"
                  />

                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex size-11 items-center justify-center rounded-xl border transition-colors ${
                        selected
                          ? "border-brand-green/30 bg-brand-green/10 text-foreground"
                          : "border-border bg-surface text-muted-foreground"
                      }`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>

                    <span
                      className={`flex size-5 items-center justify-center rounded-full border transition-colors ${
                        selected
                          ? "border-brand-green bg-brand-green text-brand-navy"
                          : "border-border bg-background"
                      }`}
                    >
                      {selected && (
                        <Check className="size-3 stroke-3" aria-hidden="true" />
                      )}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-foreground">
                      {option.label}
                    </p>

                    <p className="text-xs leading-5 text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg border border-brand-green/25 bg-brand-green/10 px-3.5 py-3 text-sm text-foreground"
          >
            {success}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-border bg-surface-muted/40 px-5 py-4 sm:px-7">
        <Button
          type="submit"
          disabled={!hasChanges || isPending}
          className="min-h-10 min-w-36 rounded-lg px-5 font-medium"
        >
          {isPending ? "Saving..." : "Save Appearance"}
        </Button>
      </div>
    </form>
  );
}
