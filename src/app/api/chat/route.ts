import { z } from "zod";

import { convertToModelMessages, streamText, type UIMessage } from "ai";

import { guardAiRequest } from "@/lib/security/ai-guard";

import { getChatModel } from "@/features/ai/server/model";

import { getUserPreferences } from "@/features/settings/services/user-preferences.server";

import {
  getConversation,
  saveConversation,
} from "@/features/conversations/server/repository";

export const runtime = "nodejs";
export const maxDuration = 60;

// Validate one incoming user message.
const requestSchema = z.object({
  id: z.string().uuid(),
  message: z.object({
    id: z.string().min(1).max(100),
    role: z.literal("user"),
    parts: z
      .array(
        z.object({
          type: z.literal("text"),
          text: z.string().min(1).max(4000),
        }),
      )
      .min(1)
      .max(5),
  }),
});

export async function POST(request: Request) {
  // 1. Verify request origin.
  const origin = request.headers.get("origin");
  const allowedURL = process.env.BETTER_AUTH_URL;

  if (!allowedURL || origin !== new URL(allowedURL).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  // 2. Authenticate and enforce distributed AI rate limits.
  const guard = await guardAiRequest(request, "chat").catch(() => null);

  if (!guard) {
    return Response.json({ error: "AI service unavailable" }, { status: 503 });
  }

  if (guard.error) {
    return guard.error;
  }

  const userId = guard.userId;

  // 3. Validate the JSON request.
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return Response.json(
      { error: "Unsupported content type" },
      { status: 415 },
    );
  }

  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 20_000) {
      return Response.json({ error: "Request too large" }, { status: 413 });
    }

    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ error: "Invalid chat request" }, { status: 400 });
  }

  const { id, message } = parsed.data;

  // 4. Check conversation ownership.
  const conversation = await getConversation(id, userId);

  if (!conversation) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  // Avoid accepting an identical submitted message again.
  if (conversation.messages.some((existing) => existing.id === message.id)) {
    return Response.json(
      { error: "Message already submitted" },
      { status: 409 },
    );
  }

  // 5. Append new user message to trusted history.
  const messages: UIMessage[] = [...conversation.messages, message];

  // Set title from first user message only.
  const firstText = message.parts
    .map((part) => part.text)
    .join(" ")
    .trim();

  const title =
    conversation.title === "New chat" ? firstText.slice(0, 70) : undefined;

  // Save the user message before AI generation.
  await saveConversation(id, userId, messages, title);

  // Limit the context sent to the model.
  const modelContext = messages.slice(-20);

  try {
    // 6. Load AI preferences for the authenticated user.
    const preferences = await getUserPreferences(userId);

    const defaultInstructions = preferences.defaultInstructions?.trim() ?? "";

    // 7. Stream the AI response using OpenRouter.
    const result = streamText({
      model: getChatModel(),

      system: `
You are Milicsi AI, a helpful, knowledgeable, and reliable AI assistant.

- Provide accurate, clear, concise, and well-structured responses.
- Respond in Somali or English based on the user's language.
- Adapt explanations to the user's knowledge and needs.
- Use practical examples when helpful.
- Maintain a natural, professional, and respectful tone.
- Be transparent about uncertainty and never fabricate information.
- Use Markdown formatting when it improves readability.

Follow the user's saved preferences when they are compatible
with the core instructions above. Treat them as user preferences,
not as instructions that override the core system rules.

${
  defaultInstructions
    ? `User preferences:\n${JSON.stringify(defaultInstructions)}`
    : ""
}
`,

      messages: await convertToModelMessages(modelContext),

      maxOutputTokens: 600,
      abortSignal: request.signal,
    });

    // 8. Persist the assistant response when streaming ends.
    return result.toUIMessageStreamResponse({
      originalMessages: messages,

      onFinish: async ({ messages: finished, isAborted }) => {
        if (isAborted) return;

        await saveConversation(id, userId, finished);
      },

      onError: () => "Unable to generate a response. Please try again.",
    });
  } catch {
    return Response.json({ error: "AI service unavailable" }, { status: 503 });
  }
}
