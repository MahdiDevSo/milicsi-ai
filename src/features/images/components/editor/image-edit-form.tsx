"use client";

import type { FormEvent } from "react";
import { LoaderCircle, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ImageEditFormProps {
  prompt: string;
  error: string;
  isBusy: boolean;
  isEditing: boolean;
  canEdit: boolean;
  onPromptChange: (value: string) => void;
  onGenerate: () => Promise<void>;
}

export function ImageEditForm({
  prompt,
  error,
  isBusy,
  isEditing,
  canEdit,
  onPromptChange,
  onGenerate,
}: ImageEditFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canEdit) {
      return;
    }

    void onGenerate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-line bg-surface p-4"
      aria-busy={isBusy}
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="edit-prompt" className="block font-semibold">
          2. Describe your changes
        </label>

        <span className="text-xs text-muted-foreground">
          {prompt.length}/2000
        </span>
      </div>

      <Textarea
        id="edit-prompt"
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        maxLength={2000}
        disabled={isBusy}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "image-editor-error" : undefined}
        placeholder="Change the background, improve the lighting, or edit an object..."
        rows={4}
      />

      {/* A safe error message from the editor hook. */}
      {error && (
        <p
          id="image-editor-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <Button type="submit" disabled={!canEdit} className="gap-2">
        {isBusy ? (
          <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
        ) : (
          <WandSparkles size={17} aria-hidden="true" />
        )}

        {isEditing ? "Editing image..." : "Generate edit"}
      </Button>
    </form>
  );
}
