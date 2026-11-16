import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { ChatShell } from "@/features/chat/components/chat-shell";

export default async function HomePage() {
  // Validate the user's session on the server
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Redirect unauthenticated visitors to sign-in
  if (!session) {
    redirect("/sign-in");
  }

  // Allow authenticated users to access the chat
  return <ChatShell />;
}
