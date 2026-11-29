"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "./markdown-renderer";

import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageProps {
  message: ChatMessageData;
  isStreaming?: boolean;
}

export function ChatMessage({
  message,
  isStreaming = false,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  // Copy the complete message.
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
      className={`flex w-full min-w-0 gap-3 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {/* Assistant avatar */}
      {!isUser && (
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-navy">
          <BrandLogo variant="icon" width={22} />
        </div>
      )}

      {/* Message content */}
      <div
        className={`flex min-w-0 flex-col gap-2 ${
          isUser ? "max-w-[85%]" : "flex-1"
        }`}
      >
        {isUser ? (
          // Render user messages as plain text.
          <div className="whitespace-pre-wrap wrap-break-word rounded-2xl bg-surface-muted px-4 py-3 text-sm leading-7">
            {message.content}
          </div>
        ) : (
          // Render AI responses as rich Markdown.
          <MarkdownRenderer
            content={message.content}
            isStreaming={isStreaming}
          />
        )}

        {/* Message actions */}
        {!isStreaming && (
          <div className={isUser ? "self-end" : "self-start"}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              aria-label={copied ? "Message copied" : "Copy message"}
              title={copied ? "Copied" : "Copy message"}
              className="size-8 text-muted-foreground"
            >
              {copied ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
