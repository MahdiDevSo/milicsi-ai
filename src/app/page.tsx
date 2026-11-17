import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import {
  createConversation,
  listConversations,
} from "@/features/conversations/server/repository";

export default async function HomePage() {
  // Validate the user's session on the server
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Protect the chat from unauthenticated users
  if (!session) {
    redirect("/sign-in");
  }

  // Load the authenticated user's conversation history
  const history = await listConversations(session.user.id);

  // Open the latest conversation if one exists
  if (history.length > 0) {
    redirect(`/chat/${history[0].id}`);
  }

  // Create the first conversation for a new user
  const id = await createConversation(session.user.id);

  // Open the newly created conversation
  redirect(`/chat/${id}`);
}
