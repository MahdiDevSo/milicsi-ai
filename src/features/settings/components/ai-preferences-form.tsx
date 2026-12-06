"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  aiInstructionsSchema,
  DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH,
} from "../schemas/preferences.schema";

interface AiPreferencesFormProps {
  initialInstructions: string;
}

export function AiPreferencesForm({
  initialInstructions,
}: AiPreferencesFormProps) {
  const [instructions, setInstructions] = useState(initialInstructions);

  const [savedInstructions, setSavedInstructions] =
    useState(initialInstructions);

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasChanges = instructions !== savedInstructions;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasChanges || isPending) return;

    setError("");
    setSuccess("");

    const result = aiInstructionsSchema.safeParse(instructions);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid instructions.");
      return;
    }

    setIsPending(true);

    try {
      const response = await fetch("/api/settings/preferences", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "ai",
          defaultInstructions: result.data,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to save instructions.");
      }

      setInstructions(result.data);
      setSavedInstructions(result.data);

      setSuccess("AI preferences saved successfully.");
    } catch {
      setError("Unable to save AI preferences. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  function handleReset() {
    setInstructions("");
    setError("");
    setSuccess("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            Response preferences
          </h3>

          <p className="text-sm leading-6 text-muted-foreground">
            Customize how Milicsi AI communicates with you.
          </p>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="default-instructions"
            className="block text-sm font-medium text-foreground"
          >
            Default AI instructions
          </label>

          <p
            id="instructions-help"
            className="max-w-2xl text-sm leading-6 text-muted-foreground"
          >
            Tell Milicsi AI how you prefer responses to be written. These
            instructions will apply to new requests after chat integration is
            enabled.
          </p>

          <Textarea
            id="default-instructions"
            aria-describedby="instructions-help"
            placeholder="Example: Explain programming concepts in Somali and simple English."
            value={instructions}
            onChange={(event) => {
              setInstructions(event.target.value);
              setError("");
              setSuccess("");
            }}
            maxLength={DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH}
            disabled={isPending}
            rows={6}
            className="min-h-44 w-full resize-y rounded-xl border-input bg-background px-4 py-3.5 text-sm leading-7 text-foreground shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-5 text-muted-foreground">
              Keep instructions clear and specific.
            </p>

            <p className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
              {instructions.length}/{DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH}
            </p>
          </div>
        </div>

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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-muted/40 px-5 py-4 sm:px-7">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={isPending || instructions.length === 0}
          className="min-h-10 rounded-lg px-4"
        >
          Clear Instructions
        </Button>

        <Button
          type="submit"
          disabled={!hasChanges || isPending}
          className="min-h-10 rounded-lg px-5"
        >
          {isPending ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
}
