"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ChatComposer } from "./chat-composer";
import { ChatMessageList } from "./chat-message-list";
import { ChatWelcome } from "./chat-welcome";

import type { ChatMessageData } from "../types/chat.types";

interface ChatWorkspaceProps {
  chatId: string;
  initialMessages: UIMessage[];
}

/**
 * Milicsi AI conversation workspace.
 *
 * - AI streaming and message rendering
 * - Smart auto-scroll for conversations
 * - No scrolling on the empty welcome screen
 * - Retry and response regeneration
 * - Fixed chat composer
 */
export function ChatWorkspace({ chatId, initialMessages }: ChatWorkspaceProps) {
  const router = useRouter();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  // Create one transport per conversation.
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        credentials: "same-origin",

        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            id: chatId,
            message: messages[messages.length - 1],
          },
        }),
      }),
    [chatId],
  );

  // Manage AI messages and streaming.
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    id: chatId,
    messages: initialMessages,
    transport,

    onFinish: () => {
      router.refresh();
    },
  });

  const hasMessages = messages.length > 0;

  const isBusy = status === "submitted" || status === "streaming";

  const hasAssistantResponse = messages.some(
    (message) =>
      message.role === "assistant" &&
      message.parts.some(
        (part) => part.type === "text" && part.text.trim().length > 0,
      ),
  );

  // Convert SDK messages to the existing UI format.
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

  // Track whether the user is near the bottom.
  function handleScroll() {
    const container = scrollContainerRef.current;

    if (!container || !hasMessages) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    shouldAutoScrollRef.current = distanceFromBottom < 100;
  }

  // Keep new messages visible without interrupting reading.
  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container || !hasMessages) return;

    if (shouldAutoScrollRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, hasMessages]);

  // Submit a new message.
  function handleSendMessage(content: string) {
    const text = content.trim();

    if (isBusy || !text) return;

    shouldAutoScrollRef.current = true;

    void sendMessage({ text });
  }

  // Retry the latest response.
  function handleRetry() {
    if (isBusy || !hasMessages) return;

    shouldAutoScrollRef.current = true;

    void regenerate();
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-background">
      {/* Conversation area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex min-h-0 flex-1 flex-col overscroll-contain ${
          hasMessages ? "overflow-y-auto" : "overflow-hidden"
        }`}
      >
        {!hasMessages ? (
          <ChatWelcome />
        ) : (
          <>
            {/* Conversation messages */}
            <ChatMessageList
              messages={displayMessages}
              isResponding={status === "submitted"}
              isStreaming={status === "streaming"}
            />

            {/* Streaming status */}
            {status === "streaming" && (
              <p
                role="status"
                className="mx-auto w-full max-w-3xl px-4 pb-3 text-xs text-muted-foreground sm:px-6"
              >
                Milicsi AI is responding...
              </p>
            )}

            {/* Error feedback */}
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
                  className="gap-2"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Retry response
                </Button>
              </div>
            )}

            {/* Regenerate completed response */}
            {!error && status === "ready" && hasAssistantResponse && (
              <div className="mx-auto w-full max-w-3xl px-4 pb-5 sm:px-6">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="gap-2 text-muted-foreground"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Regenerate response
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Fixed chat composer */}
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
