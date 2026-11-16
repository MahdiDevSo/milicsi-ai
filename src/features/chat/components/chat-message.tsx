"use client";

import { useState } from "react";
import { BrainCircuit, Check, Copy, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageProps {
  message: ChatMessageData;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  // Copy message content to the clipboard
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      aria-label={isUser ? "Your message" : "AI response"}
      className={`flex w-full gap-3 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {/* Assistant avatar */}
      {!isUser && (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-navy text-brand-green">
          <BrainCircuit size={18} aria-hidden="true" />
        </div>
      )}

      <div className="flex min-w-0 max-w-[85%] flex-col gap-1 sm:max-w-[75%]">
        {/* Message bubble */}
        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 ${
            isUser
              ? "bg-surface-muted text-foreground"
              : "border border-line bg-surface text-foreground"
          }`}
        >
          {message.content}
        </div>

        {/* Copy message action */}
        <div className={isUser ? "self-end" : "self-start"}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label={copied ? "Message copied" : "Copy message"}
            className="gap-2 text-muted-foreground"
          >
            {copied ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}

            <span className="text-xs">{copied ? "Copied" : "Copy"}</span>
          </Button>
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface">
          <UserRound size={18} aria-hidden="true" />
        </div>
      )}
    </article>
  );
}
