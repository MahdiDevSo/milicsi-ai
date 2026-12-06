import { BrandLogo } from "@/components/brand/brand-logo";

import { ChatMessage } from "./chat-message";
import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageListProps {
  messages: ChatMessageData[];
  isResponding?: boolean;
  isStreaming?: boolean;
}

/**
 * Create unique React keys for rendered messages.
 *
 * Preserve existing message IDs when valid.
 * Handle missing or repeated IDs without
 * changing message content or application state.
 */
function getMessageKeys(messages: ChatMessageData[]): string[] {
  const occurrences = new Map<string, number>();

  return messages.map((message, index) => {
    const id = message.id.trim();

    if (!id) {
      return `missing-message-${index}`;
    }

    const occurrence = occurrences.get(id) ?? 0;

    occurrences.set(id, occurrence + 1);

    // Preserve original IDs for the first occurrence.
    if (occurrence === 0) {
      return id;
    }

    // Avoid duplicate keys in the rendered list.
    return `${id}-duplicate-${occurrence}-${index}`;
  });
}

export function ChatMessageList({
  messages,
  isResponding = false,
  isStreaming = false,
}: ChatMessageListProps) {
  const messageKeys = getMessageKeys(messages);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-6 sm:px-6">
      {/* Render conversation messages */}
      {messages.map((message, index) => (
        <ChatMessage
          key={messageKeys[index]}
          message={message}
          isStreaming={
            isStreaming &&
            message.role === "assistant" &&
            index === messages.length - 1
          }
        />
      ))}

      {/* Initial AI loading indicator */}
      {isResponding && (
        <div
          role="status"
          aria-label="AI is responding"
          className="flex items-center gap-3 text-sm text-muted-foreground"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-navy">
            <BrandLogo variant="icon" width={22} />
          </div>

          <span className="animate-pulse">Milicsi AI is thinking...</span>
        </div>
      )}
    </div>
  );
}
