"use client";

import { useEffect, useState } from "react";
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
  const { setTheme } = useTheme();

  const [selectedTheme, setSelectedTheme] =
    useState<ThemePreference>(initialTheme);

  const [savedTheme, setSavedTheme] = useState<ThemePreference>(initialTheme);

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Synchronize the stored preference after hydration.
  useEffect(() => {
    setTheme(initialTheme);
  }, [initialTheme, setTheme]);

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
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset disabled={isPending}>
        <legend className="text-sm font-medium text-foreground">
          Theme preference
        </legend>

        <p className="mt-2 text-sm text-muted-foreground">
          Choose how Milicsi AI looks on your device.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {themes.map((option) => {
            const Icon = option.icon;
            const selected = selectedTheme === option.value;

            return (
              <label
                key={option.value}
                className={`relative flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring ${
                  selected
                    ? "border-brand-green bg-surface"
                    : "border-border bg-surface hover:border-ring"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={option.value}
                  checked={selected}
                  onChange={() => {
                    setSelectedTheme(option.value);
                    setError("");
                    setSuccess("");
                  }}
                  className="sr-only"
                />

                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-border bg-background">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  {selected && (
                    <Check
                      className="size-4 text-foreground"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {option.label}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-foreground">
          {success}
        </p>
      )}

      <div className="flex justify-end border-t border-border pt-5">
        <Button type="submit" disabled={!hasChanges || isPending}>
          {isPending ? "Saving..." : "Save Appearance"}
        </Button>
      </div>
    </form>
  );
}
