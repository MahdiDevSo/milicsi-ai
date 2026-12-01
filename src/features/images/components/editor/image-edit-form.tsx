"use client";

import type { FormEvent, KeyboardEvent } from "react";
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
  function submit() {
    if (canEdit) void onGenerate();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  // Ctrl/Cmd + Enter submits.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="min-w-0 space-y-4 rounded-2xl border border-line bg-surface p-4"
      aria-busy={isBusy}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="edit-prompt"
          className="text-sm font-semibold tracking-tight text-foreground"
        >
          Describe your changes
        </label>

        <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[10px] tabular-nums text-muted-foreground">
          {prompt.length}/2000
        </span>
      </div>

      <Textarea
        id="edit-prompt"
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={2000}
        disabled={isBusy}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "image-editor-error" : undefined}
        placeholder="Change the background, improve the lighting, or edit an object..."
        rows={5}
        className="min-h-28 max-h-48 w-full resize-none overflow-y-auto rounded-xl border-line bg-background p-3 text-sm leading-relaxed shadow-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/30"
      />

      {error && (
        <p
          id="image-editor-error"
          role="alert"
          className="wrap-break-word rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={!canEdit}
        className="h-11 w-full gap-2 rounded-xl bg-primary font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
      >
        {isBusy ? (
          <LoaderCircle
            className="animate-spin motion-reduce:animate-none"
            size={17}
            aria-hidden="true"
          />
        ) : (
          <WandSparkles size={17} aria-hidden="true" />
        )}
        {isEditing ? "Editing image..." : "Generate edit"}
      </Button>
    </form>
  );
}
