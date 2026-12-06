"use client";

import type { ReactNode } from "react";
import type { UIMessage } from "ai";

import { ChatWorkspace } from "./chat-workspace";

interface ChatShellProps {
  chatId?: string;
  initialMessages?: UIMessage[];
  conversations: {
    id: string;
    title: string;
  }[];
  children?: ReactNode;
}

/**
 * Chat feature content.
 *
 * Global navigation, theme controls and
 * authentication now belong to the shared
 * protected application shell.
 *
 * Keep the existing ChatShell props to avoid
 * breaking chat route integrations.
 */
export function ChatShell({
  chatId,
  initialMessages,
  children,
}: ChatShellProps) {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      {children ??
        (chatId ? (
          <ChatWorkspace
            key={chatId}
            chatId={chatId}
            initialMessages={initialMessages ?? []}
          />
        ) : null)}
    </div>
  );
}
