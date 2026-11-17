import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";

import type { UIMessage } from "ai";

import { db } from "@/db";
import { conversations } from "@/db/chat-schema";

// Load a bounded page of user conversations.
export async function listConversations(
  userId: string,
  limit = 30,
  offset = 0,
) {
  return db
    .select({
      id: conversations.id,
      title: conversations.title,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt), desc(conversations.id))
    .limit(limit)
    .offset(offset);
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

// Rename a conversation owned by the current user.
export async function renameConversation(
  id: string,
  userId: string,
  title: string,
) {
  const [updated] = await db
    .update(conversations)
    .set({ title })
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .returning({
      id: conversations.id,
      title: conversations.title,
    });

  return updated ?? null;
}

// Delete a conversation owned by the current user.
export async function deleteConversation(id: string, userId: string) {
  const [deleted] = await db
    .delete(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .returning({
      id: conversations.id,
    });

  return deleted ?? null;
}
