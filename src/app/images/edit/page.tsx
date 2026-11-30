import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { ChatShell } from "@/features/chat/components/chat-shell";
import { ImageEditor } from "@/features/images/components/image-editor";

import { listImages } from "@/features/images/server/repository";
import { listImageEdits } from "@/features/images/server/edit-repository";
import { listConversations } from "@/features/conversations/server/repository";

export default async function ImageEditorPage() {
  // Require an authenticated session.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  // Only fetch data owned by the current user.
  const [images, edits, conversations] = await Promise.all([
    listImages(session.user.id),
    listImageEdits(session.user.id),
    listConversations(session.user.id),
  ]);

  return (
    <ChatShell
      conversations={conversations.map((chat) => ({
        id: chat.id,
        title: chat.title,
      }))}
    >
      <ImageEditor
        initialImages={images.map((image) => ({
          id: image.id,
          prompt: image.prompt,
          url: `/api/images/${image.id}`,
        }))}
        initialEdits={edits.map((edit) => ({
          id: edit.id,
          sourceImageId: edit.sourceImageId,
          outputImageId: edit.outputImageId,
          prompt: edit.prompt,
          status: edit.status,
        }))}
      />
    </ChatShell>
  );
}
