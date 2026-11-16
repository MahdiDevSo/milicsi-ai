"use client";

import { useEffect, useRef, useState } from "react";

// Chat feature components
import { ChatComposer } from "./chat-composer";
import { ChatMessageList } from "./chat-message-list";
import { ChatWelcome } from "./chat-welcome";

// Shared chat types
import type { ChatMessageData } from "../types/chat.types";

export function ChatWorkspace() {
  // Store temporary messages in React state.
  const [messages, setMessages] = useState<ChatMessageData[]>([]);

  // Reference to the scrollable conversation container.
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Check if the conversation contains messages.
  const hasMessages = messages.length > 0;

  // Scroll to the newest message when chat content changes.
  useEffect(() => {
    if (!hasMessages) return;

    const container = scrollContainerRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, hasMessages]);

  // Add a user message to local state.
  function handleSendMessage(content: string) {
    const newMessage: ChatMessageData = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };

    setMessages((previous) => [...previous, newMessage]);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Chat content area */}
      <div
        ref={scrollContainerRef}
        className={`
          flex min-h-0 flex-1 flex-col
          overscroll-contain
          ${
            hasMessages
              ? "overflow-y-auto"
              : "overflow-y-auto lg:overflow-y-hidden"
          }
        `}
      >
        {!hasMessages ? (
          // Display welcome screen for empty conversations.
          <ChatWelcome />
        ) : (
          <>
            {/* Display user and AI messages */}
            <ChatMessageList messages={messages} isResponding={false} />

            {/* Temporary development notice */}
            <div className="mx-auto w-full max-w-3xl px-4 pb-6 sm:px-6">
              <p role="status" className="text-xs text-muted-foreground">
                Message added locally. AI responses are not connected yet.
              </p>
            </div>
          </>
        )}
      </div>

      {/* Composer remains outside the scrollable area */}
      <div className="shrink-0 bg-background px-3 pb-2 pt-2 sm:px-6 sm:pb-4 sm:pt-3">
        <ChatComposer onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
}
