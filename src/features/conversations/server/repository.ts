import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";

import type { UIMessage } from "ai";

import { db } from "@/db";
import { conversations } from "@/db/chat-schema";

// Load the most recent conversations for one user.
export async function listConversations(userId: string) {
  return db
    .select({
      id: conversations.id,
      title: conversations.title,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt))
    .limit(50);
}

// Create a conversation owned by the current user.
export async function createConversation(userId: string) {
  const id = randomUUID();

  await db.insert(conversations).values({
    id,
    userId,
    title: "New chat",
    messages: [],
  });

  return id;
}

// Load a conversation only when it belongs to the user.
export async function getConversation(id: string, userId: string) {
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .limit(1);

  return conversation ?? null;
}

// Save conversation messages.
// The owner filter protects against cross-user updates.
export async function saveConversation(
  id: string,
  userId: string,
  messages: UIMessage[],
  title?: string,
) {
  await db
    .update(conversations)
    .set({
      messages,
      ...(title ? { title } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
}
