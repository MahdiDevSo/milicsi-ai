import { z } from "zod";

import { auth } from "@/lib/auth";

import {
  renameConversation,
  deleteConversation,
} from "@/features/conversations/server/repository";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// Validate the new conversation title.
const renameSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
  })
  .strict();

// Verify same-origin mutation requests.
function isAllowedOrigin(request: Request) {
  const baseURL = process.env.BETTER_AUTH_URL;

  return !!baseURL && request.headers.get("origin") === new URL(baseURL).origin;
}

// Rename a conversation.
export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isAllowedOrigin(request)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return Response.json(
        { error: "Invalid conversation ID" },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = renameSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Title must contain 1 to 100 characters." },
        { status: 400 },
      );
    }

    const conversation = await renameConversation(
      id,
      session.user.id,
      parsed.data.title,
    );

    if (!conversation) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return Response.json({ conversation });
  } catch {
    return Response.json(
      { error: "Unable to rename conversation" },
      { status: 500 },
    );
  }
}

// Delete a conversation.
export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isAllowedOrigin(request)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return Response.json(
        { error: "Invalid conversation ID" },
        { status: 400 },
      );
    }

    const deleted = await deleteConversation(id, session.user.id);

    if (!deleted) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return new Response(null, { status: 204 });
  } catch {
    return Response.json(
      { error: "Unable to delete conversation" },
      { status: 500 },
    );
  }
}
