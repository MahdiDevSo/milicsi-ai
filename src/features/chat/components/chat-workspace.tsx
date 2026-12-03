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
 * Features:
 * - Existing AI SDK streaming
 * - Smart conversation scrolling
 * - Dedicated message scroll container
 * - Responsive welcome and conversation states
 * - Retry and response regeneration
 * - Persistent bottom composer
 * - GlobalAppShell compatibility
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

  // Preserve the existing AI SDK workflow.
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    id: chatId,
    messages: initialMessages,
    transport,

    onFinish: () => {
      router.refresh();

      // Notify the persistent sidebar that
      // conversation details may have changed.
      window.dispatchEvent(new Event("milicsi:conversations-changed"));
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

  // Convert AI SDK messages into the existing UI format.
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

  /**
   * Detect whether the user is near the bottom.
   *
   * Do not force scrolling when the user
   * is reading previous messages.
   */
  function handleScroll() {
    const container = scrollContainerRef.current;

    if (!container || !hasMessages) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    shouldAutoScrollRef.current = distanceFromBottom < 100;
  }

  /**
   * Keep streaming messages visible
   * only when automatic scrolling is enabled.
   */
  useEffect(() => {
    const container = scrollContainerRef.current;

    if (!container || !hasMessages) {
      return;
    }

    if (shouldAutoScrollRef.current) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, hasMessages]);

  /**
   * Send a new user message.
   */
  function handleSendMessage(content: string) {
    const text = content.trim();

    if (isBusy || !text) {
      return;
    }

    shouldAutoScrollRef.current = true;

    void sendMessage({ text });
  }

  /**
   * Retry or regenerate the assistant response.
   */
  function handleRetry() {
    if (isBusy || !hasMessages) {
      return;
    }

    shouldAutoScrollRef.current = true;

    void regenerate();
  }

  return (
    <section
      aria-label="AI Chat Workspace"
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background"
    >
      {/* Conversation content */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`
          flex min-h-0 min-w-0 flex-1 flex-col
          overscroll-contain
          ${hasMessages ? "overflow-y-auto" : "overflow-hidden"}
        `}
      >
        {!hasMessages ? (
          /* Clean empty conversation state */
          <div className="flex min-h-0 w-full flex-1 flex-col">
            <ChatWelcome />
          </div>
        ) : (
          <div className="flex w-full min-w-0 flex-col pb-4">
            {/* Existing conversation rendering */}
            <ChatMessageList
              messages={displayMessages}
              isResponding={status === "submitted"}
              isStreaming={status === "streaming"}
            />

            {/* Streaming feedback */}
            {status === "streaming" && (
              <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6">
                <p
                  role="status"
                  className="text-xs leading-5 text-muted-foreground"
                >
                  Milicsi AI is responding...
                </p>
              </div>
            )}

            {/* Request error */}
            {error && (
              <div
                role="alert"
                className="mx-auto w-full max-w-3xl px-4 pb-5 sm:px-6"
              >
                <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                  <p className="text-sm leading-6 text-destructive">
                    Unable to generate a response. Please try again.
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isBusy}
                    onClick={handleRetry}
                    className="mt-3 min-h-9 gap-2 rounded-lg"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Retry response
                  </Button>
                </div>
              </div>
            )}

            {/* Regenerate completed assistant response */}
            {!error && status === "ready" && hasAssistantResponse && (
              <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  className="min-h-9 gap-2 rounded-lg text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Regenerate response
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Persistent chat composer */}
      <div className="z-10 w-full shrink-0 border-t border-border/50 bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4 sm:pt-4">
        <div className="mx-auto w-full max-w-3xl">
          <ChatComposer
            onSendMessage={handleSendMessage}
            onStop={stop}
            isBusy={isBusy}
          />
        </div>
      </div>
    </section>
  );
}
