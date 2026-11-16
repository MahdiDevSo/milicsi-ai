"use client";

import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatComposerProps {
  onSendMessage: (content: string) => void;
}

const MAX_MESSAGE_LENGTH = 4000;

export function ChatComposer({ onSendMessage }: ChatComposerProps) {
  // Store the current textarea value
  const [input, setInput] = useState("");

  const message = input.trim();
  const canSend = message.length > 0;

  // Validate and submit the current message
  function sendMessage() {
    if (!canSend) return;

    onSendMessage(message);
    setInput("");
  }

  // Handle button/form submission
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage();
  }

  // Enter sends, Shift+Enter creates a new line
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
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-panel)] transition-colors focus-within:border-ring">
        {/* Message input */}
        <Textarea
          aria-label="Chat message"
          placeholder="Ask Garaad anything..."
          value={input}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          className="max-h-48 min-h-16 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0 focus-visible:border-transparent"
        />

        {/* Composer actions */}
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="px-2 text-xs text-muted-foreground">
            {input.length}/{MAX_MESSAGE_LENGTH}
          </span>

          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!canSend}
            className="rounded-full"
          >
            <ArrowUp size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Enter to send, Shift + Enter for a new line
      </p>
    </form>
  );
}
