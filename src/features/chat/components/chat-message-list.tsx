import { BrainCircuit } from "lucide-react";

import { ChatMessage } from "./chat-message";
import type { ChatMessageData } from "../types/chat.types";

interface ChatMessageListProps {
  messages: ChatMessageData[];
  isResponding?: boolean;
}

export function ChatMessageList({
  messages,
  isResponding = false,
}: ChatMessageListProps) {
  return (
    <div
      aria-label="Chat messages"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6"
    >
      {/* Render messages in their original order */}
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}

      {/* Reserved for future AI streaming state */}
      {isResponding && (
        <div
          role="status"
          aria-label="AI is responding"
          className="flex items-center gap-3"
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-brand-navy text-brand-green">
            <BrainCircuit size={18} aria-hidden="true" />
          </div>

          <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface px-4 py-3">
            <span className="size-2 animate-pulse rounded-full bg-primary" />
            <span className="size-2 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
            <span className="size-2 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
          </div>
        </div>
      )}
    </div>
  );
}
