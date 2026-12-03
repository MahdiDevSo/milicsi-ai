import "server-only";

import { and, count, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { conversations } from "@/db/chat-schema";
import { generatedImages } from "@/db/image-schema";
import { imageEdits } from "@/db/image-edit-schema";

import type { DashboardActivity } from "../types/dashboard.types";

/**
 * Milicsi AI Dashboard Repository.
 *
 * Reads real authenticated user data.
 *
 * Security:
 * - All queries enforce user ownership.
 * - Deleted images are excluded.
 * - Only completed image edits are counted.
 * - No private blob URLs are exposed.
 */

const MAX_RECENT_LIMIT = 20;

function safeLimit(limit: number): number {
  if (!Number.isFinite(limit)) {
    return 5;
  }

  return Math.min(Math.max(Math.trunc(limit), 1), MAX_RECENT_LIMIT);
}

function activityTitle(value: string, fallback: string): string {
  const normalized = value.trim().replace(/\s+/g, " ");

  if (!normalized) {
    return fallback;
  }

  return normalized.length > 100
    ? `${normalized.slice(0, 100)}...`
    : normalized;
}

/**
 * Count conversations owned by the user.
 */
export async function countUserConversations(userId: string): Promise<number> {
  const [result] = await db
    .select({
      total: count(),
    })
    .from(conversations)
    .where(eq(conversations.userId, userId));

  return result?.total ?? 0;
}

/**
 * Count images that have not been logically deleted.
 */
export async function countUserGeneratedImages(
  userId: string,
): Promise<number> {
  const [result] = await db
    .select({
      total: count(),
    })
    .from(generatedImages)
    .where(
      and(
        eq(generatedImages.userId, userId),
        isNull(generatedImages.deletedAt),
      ),
    );

  return result?.total ?? 0;
}

/**
 * Count successfully completed image edits.
 */
export async function countUserImageEdits(userId: string): Promise<number> {
  const [result] = await db
    .select({
      total: count(),
    })
    .from(imageEdits)
    .where(
      and(eq(imageEdits.userId, userId), eq(imageEdits.status, "COMPLETED")),
    );

  return result?.total ?? 0;
}

/**
 * Get recently updated conversations.
 */
export async function listRecentUserConversations(
  userId: string,
  limit: number,
): Promise<DashboardActivity[]> {
  const records = await db
    .select({
      id: conversations.id,
      title: conversations.title,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt))
    .limit(safeLimit(limit));

  return records.map((record) => ({
    id: record.id,
    type: "chat",
    title: activityTitle(record.title, "New conversation"),
    createdAt: record.updatedAt.toISOString(),
    href: `/chat/${encodeURIComponent(record.id)}`,
  }));
}

/**
 * Get recently generated, non-deleted images.
 */
export async function listRecentUserGeneratedImages(
  userId: string,
  limit: number,
): Promise<DashboardActivity[]> {
  const records = await db
    .select({
      id: generatedImages.id,
      prompt: generatedImages.prompt,
      createdAt: generatedImages.createdAt,
    })
    .from(generatedImages)
    .where(
      and(
        eq(generatedImages.userId, userId),
        isNull(generatedImages.deletedAt),
      ),
    )
    .orderBy(desc(generatedImages.createdAt))
    .limit(safeLimit(limit));

  return records.map((record) => ({
    id: record.id,
    type: "image",
    title: activityTitle(record.prompt, "Generated image"),
    createdAt: record.createdAt.toISOString(),
    href: "/images",
  }));
}

/**
 * Get recently completed image edits.
 */
export async function listRecentUserImageEdits(
  userId: string,
  limit: number,
): Promise<DashboardActivity[]> {
  const records = await db
    .select({
      id: imageEdits.id,
      prompt: imageEdits.prompt,
      createdAt: imageEdits.createdAt,
    })
    .from(imageEdits)
    .where(
      and(eq(imageEdits.userId, userId), eq(imageEdits.status, "COMPLETED")),
    )
    .orderBy(desc(imageEdits.createdAt))
    .limit(safeLimit(limit));

  return records.map((record) => ({
    id: record.id,
    type: "edit",
    title: activityTitle(record.prompt, "Edited image"),
    createdAt: record.createdAt.toISOString(),
    href: "/images/edit",
  }));
}
