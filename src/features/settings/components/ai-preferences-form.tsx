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

  const hasChanges = instructions.trim() !== savedInstructions;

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
      className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="space-y-2">
        <label
          htmlFor="default-instructions"
          className="block text-sm font-medium text-foreground"
        >
          Default AI instructions
        </label>

        <p
          id="instructions-help"
          className="text-sm leading-6 text-muted-foreground"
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
          className="min-h-36 resize-y"
        />

        <p className="text-right text-xs text-muted-foreground">
          {instructions.length}/{DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH}
        </p>
      </div>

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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={isPending || instructions.length === 0}
        >
          Clear Instructions
        </Button>

        <Button type="submit" disabled={!hasChanges || isPending}>
          {isPending ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  );
}
