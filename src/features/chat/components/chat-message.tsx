import { BrainCircuit, UserRound } from "lucide-react";

import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageProps {
  message: ChatMessageData;
}

export function ChatMessage({ message }: ChatMessageProps) {
  // Determine who sent this message
  const isUser = message.role === "user";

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

      {/* Message content */}
      <div
        className={`
          max-w-[85%] rounded-2xl px-4 py-3
          text-sm leading-7 whitespace-pre-wrap break-words
          sm:max-w-[75%]
          ${
            isUser
              ? "bg-surface-muted text-foreground"
              : "border border-line bg-surface text-foreground"
          }
        `}
      >
        {message.content}
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-foreground">
          <UserRound size={18} aria-hidden="true" />
        </div>
      )}
    </article>
  );
}
