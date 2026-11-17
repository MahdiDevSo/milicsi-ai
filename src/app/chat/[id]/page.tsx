
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { ChatShell } from "@/features/chat/components/chat-shell";

import {
  getConversation,
  listConversations,
} from "@/features/conversations/server/repository";

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

export default async function ChatPage({
  params,
}: ChatPageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const { id } = await params;

  // Never load another user's conversation.
  const conversation = await getConversation(
    id,
    session.user.id,
  );

  if (!conversation) {
    notFound();
  }

  const history = await listConversations(session.user.id);

  return (
    <ChatShell
      chatId={conversation.id}
      initialMessages={conversation.messages}
      conversations={history.map((chat) => ({
        id: chat.id,
        title: chat.title,
      }))}
    />
  );
}
