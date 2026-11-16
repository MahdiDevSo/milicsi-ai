"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ChatComposer } from "./chat-composer";
import { ChatMessageList } from "./chat-message-list";
import { ChatWelcome } from "./chat-welcome";

import type { ChatMessageData } from "../types/chat.types";

// Create the HTTP transport once.
const chatTransport = new DefaultChatTransport({
  api: "/api/chat",

  // Include same-origin Better Auth session cookies.
  credentials: "same-origin",

  // Send only the text parts accepted by our Step 3.1 API.
  prepareSendMessagesRequest: ({ messages }) => ({
    body: {
      messages: messages
        .filter(
          (message) => message.role === "user" || message.role === "assistant",
        )
        .slice(-20)
        .map((message) => ({
          id: message.id,
          role: message.role,
          parts: message.parts
            .filter((part) => part.type === "text")
            .map((part) => ({
              type: "text" as const,
              text: part.text,
            })),
        }))
        .filter((message) => message.parts.length > 0),
    },
  }),
});

export function ChatWorkspace() {
  // Reference to the scrollable chat area.
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // AI SDK manages requests, messages, and streaming.
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    transport: chatTransport,
  });

  const hasMessages = messages.length > 0;

  const isBusy = status === "submitted" || status === "streaming";

  // Convert AI SDK text parts to our existing UI format.
  const displayMessages: ChatMessageData[] = messages
    .filter(
      (message) => message.role === "user" || message.role === "assistant",
    )
    .map((message) => ({
      id: message.id,
      role: message.role as "user" | "assistant",
      content: message.parts
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join(""),
    }))
    .filter((message) => message.content.length > 0);

  // Keep the newest streamed text visible.
  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container || !hasMessages) return;

    container.scrollTop = container.scrollHeight;
  }, [messages, hasMessages]);

  // Submit a message to the authenticated AI API.
  function handleSendMessage(content: string) {
    if (isBusy || !content.trim()) return;

    void sendMessage({
      text: content.trim(),
    });
  }

  // Retry the most recent AI response.
  function handleRetry() {
    if (isBusy || !hasMessages) return;

    void regenerate();
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Scrollable conversation area */}
      <div
        ref={scrollContainerRef}
        className={`flex min-h-0 flex-1 flex-col overscroll-contain ${
          hasMessages
            ? "overflow-y-auto"
            : "overflow-y-auto lg:overflow-y-hidden"
        }`}
      >
        {!hasMessages ? (
          <ChatWelcome />
        ) : (
          <>
            {/* Existing reusable message list */}
            <ChatMessageList
              messages={displayMessages}
              isResponding={status === "submitted"}
            />

            {/* AI request status */}
            {status === "streaming" && (
              <p
                role="status"
                className="mx-auto w-full max-w-3xl px-4 pb-3 text-xs text-muted-foreground sm:px-6"
              >
                Garaad AI is responding...
              </p>
            )}

            {/* Safe error feedback */}
            {error && (
              <div
                role="alert"
                className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6"
              >
                <p className="mb-3 text-sm text-destructive">
                  Unable to generate a response. Please try again.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={handleRetry}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Retry response
                </Button>
              </div>
            )}

            {/* Regenerate latest answer after completion */}
            {!error && status === "ready" && (
              <div className="mx-auto w-full max-w-3xl px-4 pb-5 sm:px-6">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="gap-2 text-muted-foreground"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  Regenerate response
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Fixed composer area */}
      <div className="shrink-0 bg-background px-3 pb-2 pt-2 sm:px-6 sm:pb-4 sm:pt-3">
        <ChatComposer
          onSendMessage={handleSendMessage}
          onStop={stop}
          isBusy={isBusy}
        />
      </div>
    </div>
  );
}
