import { auth } from "@/lib/auth";
import { getChatModel } from "@/features/ai/server/model";

import { convertToModelMessages, streamText } from "ai";

import { z } from "zod";

// Use Node.js for Better Auth and AI provider access.
export const runtime = "nodejs";

// Maximum execution duration, subject to hosting limits.
export const maxDuration = 60;

// Validate text-only UI messages.
const messageSchema = z.object({
  id: z.string().min(1).max(100),
  role: z.enum(["user", "assistant"]),
  parts: z
    .array(
      z.object({
        type: z.literal("text"),
        text: z.string().max(4000),
      }),
    )
    .min(1)
    .max(5),
});

const requestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(20),
});

export async function POST(request: Request) {
  // 1. Verify authentication on every API request.
  let session;

  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch {
    return Response.json(
      { error: "Authentication service unavailable." },
      { status: 503 },
    );
  }

  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  // 2. Accept only JSON requests.
  const contentType = request.headers.get("content-type");

  if (!contentType?.toLowerCase().startsWith("application/json")) {
    return Response.json(
      { error: "Content-Type must be application/json." },
      { status: 415 },
    );
  }

  // 3. Require requests from the configured application origin.
  const origin = request.headers.get("origin");
  const allowedOrigin = process.env.BETTER_AUTH_URL;

  if (!allowedOrigin || origin !== new URL(allowedOrigin).origin) {
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  }

  // 4. Read a bounded JSON body.
  let body: unknown;

  try {
    const rawBody = await request.text();

    if (rawBody.length > 100_000) {
      return Response.json(
        { error: "Request body is too large." },
        { status: 413 },
      );
    }

    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  // 5. Validate messages with Zod.
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "Invalid chat messages." }, { status: 400 });
  }

  const messages = parsed.data.messages;

  // The newest message must be from the user.
  const lastMessage = messages[messages.length - 1];

  if (lastMessage.role !== "user") {
    return Response.json(
      { error: "The last message must be from the user." },
      { status: 400 },
    );
  }

  // 6. Start AI generation.
  try {
    const result = streamText({
      model: getChatModel(),

      system:
        "You are Garaad AI, a professional, knowledgeable, and reliable AI assistant. Provide accurate, clear, concise, and well-structured responses tailored to the user's needs. " +
        "Respond in Somali or English based on the user's language. Use practical examples when helpful, maintain a natural and respectful tone, and be transparent about uncertainty.",

      messages: await convertToModelMessages(messages),

      maxOutputTokens: 600,

      // Stop generation when the client disconnects.
      abortSignal: request.signal,
    });

    // 7. Return a UI-compatible streaming response.
    return result.toUIMessageStreamResponse({
      onError: () => {
        // Never expose API keys or internal provider errors.
        return "Unable to generate a response. Please try again.";
      },
    });
  } catch {
    return Response.json({ error: "AI service unavailable." }, { status: 503 });
  }
}
