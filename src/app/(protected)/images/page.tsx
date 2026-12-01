import type { Metadata } from "next";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import { ChatShell } from "@/features/chat/components/chat-shell";
import { ImageWorkspace } from "@/features/images/components/image-workspace";

import { listImages } from "@/features/images/server/repository";
import { listConversations } from "@/features/conversations/server/repository";

export const metadata: Metadata = {
  title: "Image Generation",
};

/**
 * Protected AI image generation workspace.
 */
export default async function ImagesPage() {
  // Protect the image workspace.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  // Load only the current user's data.
  const [images, conversations] = await Promise.all([
    listImages(session.user.id),
    listConversations(session.user.id),
  ]);

  return (
    <ChatShell
      conversations={conversations.map((chat) => ({
        id: chat.id,
        title: chat.title,
      }))}
    >
      <ImageWorkspace
        initialImages={images.map((image) => ({
          id: image.id,
          prompt: image.prompt,
          url: `/api/images/${image.id}`,
        }))}
      />
    </ChatShell>
  );
}
