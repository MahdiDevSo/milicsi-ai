"use client";

import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatComposerProps {
  onSendMessage: (content: string) => void;
  onStop: () => void;
  isBusy: boolean;
}

const MAX_MESSAGE_LENGTH = 4000;

/**
 * Milicsi AI chat message composer.
 *
 * Supports message validation, keyboard shortcuts,
 * AI generation control, and responsive layout.
 */
export function ChatComposer({
  onSendMessage,
  onStop,
  isBusy,
}: ChatComposerProps) {
  // Store the current message locally.
  const [input, setInput] = useState("");

  const message = input.trim();
  const canSend = message.length > 0 && !isBusy;

  // Validate and submit a new message.
  function sendMessage() {
    if (!canSend) return;

    onSendMessage(message);
    setInput("");
  }

  // Handle form submission.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage();
  }

  // Enter sends; Shift + Enter adds a new line.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-(--shadow-panel) transition-colors focus-within:border-ring">
        {/* Chat message input */}
        <Textarea
          aria-label="Chat message"
          placeholder="Ask Milicsi anything..."
          value={input}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isBusy}
          rows={2}
          className="max-h-32 min-h-12 resize-none overflow-y-auto border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:border-transparent focus-visible:ring-0 sm:max-h-48 sm:min-h-16"
        />

        {/* Composer actions */}
        <div className="mt-2 flex items-center justify-between gap-3">
          {/* Character counter */}
          <span className="px-2 text-xs text-muted-foreground">
            {input.length}/{MAX_MESSAGE_LENGTH}
          </span>

          {/* Stop or Send button */}
          {isBusy ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Stop generating"
              onClick={onStop}
              className="rounded-full"
            >
              <Square size={15} aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon"
              disabled={!canSend}
              aria-label="Send message"
              className="rounded-full"
            >
              <ArrowUp size={18} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {/* Keyboard instructions */}
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Enter to send, Shift + Enter for a new line
      </p>
    </form>
  );
}
