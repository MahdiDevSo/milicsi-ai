import { auth } from "@/lib/auth";

import {
  createConversation,
  listConversations,
} from "@/features/conversations/server/repository";

export const runtime = "nodejs";

// Read conversations belonging to the current user.
export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await listConversations(session.user.id);

  return Response.json({ conversations });
}

// Create a new conversation.
export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only accept same-origin browser requests.
  const allowedURL = process.env.BETTER_AUTH_URL;
  const origin = request.headers.get("origin");

  if (!allowedURL || origin !== new URL(allowedURL).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = await createConversation(session.user.id);

  return Response.json({ id }, { status: 201 });
}
