import { BrandLogo } from "@/components/brand/brand-logo";

import { ChatMessage } from "./chat-message";
import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageListProps {
  messages: ChatMessageData[];
  isResponding?: boolean;
  isStreaming?: boolean;
}

export function ChatMessageList({
  messages,
  isResponding = false,
  isStreaming = false,
}: ChatMessageListProps) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-6 sm:px-6">
      {/* Render conversation messages */}
      {messages.map((message, index) => (
        <ChatMessage
          key={`${message.id}-${index}`}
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
