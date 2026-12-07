"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
 * Extract visible text from an AI SDK message.
 */
function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

/**
 * Reset conversation-specific state when the chat ID changes.
 */
export function ChatWorkspace(props: ChatWorkspaceProps) {
  return <ChatWorkspaceContent key={props.chatId} {...props} />;
}

/**
 * Milicsi AI conversation workspace.
 *
 * Supports:
 * - Reliable AI streaming
 * - Retry and regeneration
 * - Empty response detection
 * - Conversation persistence
 * - Smart scrolling
 * - Responsive layout
 */
function ChatWorkspaceContent({ chatId, initialMessages }: ChatWorkspaceProps) {
  const router = useRouter();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  const [responseError, setResponseError] = useState<string | null>(null);

  // Create one transport per conversation.
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",

        credentials: "same-origin",

        prepareSendMessagesRequest: ({ messages, trigger }) => {
          const lastUserMessage = messages
            .filter((message) => message.role === "user")
            .at(-1);

          return {
            body: {
              id: chatId,
              trigger,
              message: lastUserMessage,
            },
          };
        },
      }),
    [chatId],
  );

  const { messages, sendMessage, status, error, stop, regenerate, clearError } =
    useChat({
      id: chatId,

      messages: initialMessages,

      transport,

      onError: (error) => {
        console.error("[CHAT_CLIENT_ERROR]", {
          name: error.name,
        });

        setResponseError("Unable to generate a response. Please try again.");
      },

      onFinish: ({ message, isAbort, isDisconnect, isError, finishReason }) => {
        const text = getMessageText(message).trim();

        console.info("[CHAT_CLIENT_FINISHED]", {
          isAbort,
          isDisconnect,
          isError,
          finishReason,
          responseLength: text.length,
        });

        if (isAbort) {
          return;
        }

        if (isDisconnect) {
          setResponseError("The connection was interrupted. Please retry.");

          return;
        }

        if (isError || finishReason === "error") {
          setResponseError("Unable to generate a response. Please try again.");

          return;
        }

        if (!text) {
          console.warn("[CHAT_CLIENT_EMPTY_RESPONSE]", {
            finishReason,
          });

          setResponseError("The AI returned an empty response. Please retry.");

          return;
        }

        setResponseError(null);

        router.refresh();

        // Notify the persistent sidebar.
        window.dispatchEvent(new Event("milicsi:conversations-changed"));
      },
    });

  const hasMessages = messages.length > 0;

  const isBusy = status === "submitted" || status === "streaming";

  const lastMessage = messages.at(-1);

  const hasAssistantResponse =
    lastMessage?.role === "assistant" &&
    getMessageText(lastMessage).trim().length > 0;

  const hasUserMessage = messages.some((message) => message.role === "user");

  const chatError =
    responseError ??
    (error ? "Unable to generate a response. Please try again." : null);

  // Convert AI SDK messages to the existing UI format.
  const displayMessages: ChatMessageData[] = messages
    .filter(
      (message) => message.role === "user" || message.role === "assistant",
    )
    .map((message) => ({
      id: message.id,

      role: message.role as "user" | "assistant",

      content: getMessageText(message),
    }))
    .filter((message) => message.content.trim().length > 0);

  /**
   * Detect whether the user is near the bottom.
   *
   * Do not force scrolling while the user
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
   * Keep streaming messages visible.
   *
   * This effect synchronizes with the DOM
   * without updating React state.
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
  async function handleSendMessage(content: string) {
    const text = content.trim();

    if (isBusy || !text) {
      return;
    }

    if (text.length > 4000) {
      setResponseError("Your message must not exceed 4,000 characters.");

      return;
    }

    setResponseError(null);

    clearError();

    shouldAutoScrollRef.current = true;

    try {
      await sendMessage({ text });
    } catch (error) {
      console.error("[CHAT_SEND_ERROR]", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      setResponseError("Unable to send your message. Please try again.");
    }
  }

  /**
   * Retry or regenerate the latest assistant response.
   */
  async function handleRetry() {
    if (isBusy || !hasUserMessage) {
      return;
    }

    setResponseError(null);

    clearError();

    shouldAutoScrollRef.current = true;

    try {
      await regenerate();
    } catch (error) {
      console.error("[CHAT_RETRY_ERROR]", {
        name: error instanceof Error ? error.name : "UnknownError",
      });

      setResponseError("Unable to regenerate the response. Please try again.");
    }
  }

  /**
   * Stop the active generation.
   */
  function handleStop() {
    setResponseError(null);

    void stop();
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
          <div className="flex min-h-0 w-full flex-1 flex-col">
            <ChatWelcome />
          </div>
        ) : (
          <div className="flex w-full min-w-0 flex-col pb-4">
            {/* Conversation messages */}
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

            {/* Regenerate completed assistant response */}
            {!chatError && status === "ready" && hasAssistantResponse && (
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

            {/* Retry incomplete or stopped response */}
            {!chatError &&
              status === "ready" &&
              hasUserMessage &&
              !hasAssistantResponse && (
                <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="min-h-9 gap-2 rounded-lg"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Retry response
                  </Button>
                </div>
              )}
          </div>
        )}

        {/* Request and streaming errors */}
        {chatError && (
          <div
            role="alert"
            className="mx-auto w-full max-w-3xl px-4 pb-5 sm:px-6"
          >
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <p className="text-sm leading-6 text-destructive">{chatError}</p>

              {hasUserMessage && (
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
              )}
            </div>
          </div>
        )}
      </div>

      {/* Persistent chat composer */}
      <div className="z-10 w-full shrink-0 border-t border-border/50 bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-4 sm:pt-4">
        <div className="mx-auto w-full max-w-3xl">
          <ChatComposer
            onSendMessage={handleSendMessage}
            onStop={handleStop}
            isBusy={isBusy}
          />
        </div>
      </div>
    </section>
  );
}
