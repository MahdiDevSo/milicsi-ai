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

// Define the data required by each conversation.
interface ChatWorkspaceProps {
  chatId: string;
  initialMessages: UIMessage[];
}

export function ChatWorkspace({ chatId, initialMessages }: ChatWorkspaceProps) {
  // Manage navigation and server data refresh.
  const router = useRouter();

  // Reference to the scrollable chat area.
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Create a transport for the current conversation.
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        credentials: "same-origin",

        // Send the conversation ID and latest message.
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            id: chatId,
            message: messages[messages.length - 1],
          },
        }),
      }),
    [chatId],
  );

  // Manage conversation messages and AI streaming.
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    id: chatId,
    messages: initialMessages,
    transport,

    // Refresh conversation history after the AI response.
    onFinish: () => {
      router.refresh();
    },
  });

  const hasMessages = messages.length > 0;

  const isBusy = status === "submitted" || status === "streaming";

  // Convert AI SDK messages to our existing UI format.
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
            {/* Render messages with streaming state */}
            <ChatMessageList
              messages={displayMessages}
              isResponding={status === "submitted"}
              isStreaming={status === "streaming"}
            />

            {/* AI streaming status */}
            {status === "streaming" && (
              <p
                role="status"
                className="mx-auto w-full max-w-3xl px-4 pb-3 text-xs text-muted-foreground sm:px-6"
              >
                Milicsi AI is responding...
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

            {/* Regenerate the latest answer */}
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
