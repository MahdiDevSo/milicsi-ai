import { z } from "zod";

import { auth } from "@/lib/auth";

import {
  createConversation,
  listConversations,
} from "@/features/conversations/server/repository";

export const runtime = "nodejs";

// Read a paginated list of conversations for the current user.
export async function GET(request: Request) {
  try {
    // Validate the authenticated user.
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Read pagination parameters from the URL.
    const url = new URL(request.url);

    // Validate pagination parameters.
    const schema = z.object({
      page: z.coerce.number().int().min(1).max(1000),
      limit: z.coerce.number().int().min(1).max(50),
    });

    const parsed = schema.safeParse({
      page: url.searchParams.get("page") ?? "1",
      limit: url.searchParams.get("limit") ?? "30",
    });

    if (!parsed.success) {
      return Response.json({ error: "Invalid pagination" }, { status: 400 });
    }

    // Calculate the database offset.
    const { page, limit } = parsed.data;
    const offset = (page - 1) * limit;

    // Fetch one extra record to detect the next page.
    const rows = await listConversations(session.user.id, limit + 1, offset);

    // Return conversations and pagination metadata.
    return Response.json({
      conversations: rows.slice(0, limit),
      page,
      limit,
      hasMore: rows.length > limit,
    });
  } catch {
    return Response.json(
      { error: "Unable to load conversations" },
      { status: 500 },
    );
  }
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
