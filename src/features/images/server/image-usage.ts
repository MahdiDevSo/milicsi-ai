import "server-only";

import { randomUUID } from "node:crypto";

import { and, count, eq, gte, inArray, isNull, sql } from "drizzle-orm";

import { db } from "@/db";
import { generatedImages } from "@/db/image-schema";
import { imageEdits } from "@/db/image-edit-schema";

const DAILY_EDIT_LIMIT = 20;
const ACTIVE_EDIT_LIMIT = 2;

export class ImageUsageError extends Error {
  constructor(
    public readonly code:
      | "SOURCE_UNAVAILABLE"
      | "DAILY_LIMIT"
      | "CONCURRENCY_LIMIT",
  ) {
    super(code);
  }
}

/**
 * Reserve one editing request atomically.
 *
 * A PostgreSQL transaction-scoped advisory lock serializes
 * reservations for the same user across server instances.
 *
 * This is a usage-control baseline, not a durable AI queue.
 */
export async function reserveImageEdit(input: {
  userId: string;
  sourceImageId: string;
  prompt: string;
  requestKey: string;
}) {
  return db.transaction(async (tx) => {
    // Serialize usage reservation decisions for this user.
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${input.userId}))`,
    );

    // Return an existing operation for a repeated request key.
    const [existing] = await tx
      .select({
        id: imageEdits.id,
        status: imageEdits.status,
      })
      .from(imageEdits)
      .where(
        and(
          eq(imageEdits.userId, input.userId),
          eq(imageEdits.requestKey, input.requestKey),
        ),
      )
      .limit(1);

    if (existing) {
      return {
        id: existing.id,
        status: existing.status,
        created: false as const,
      };
    }

    // Use the same row-lock convention as Safe Delete.
    const [source] = await tx
      .select({ id: generatedImages.id })
      .from(generatedImages)
      .where(
        and(
          eq(generatedImages.id, input.sourceImageId),
          eq(generatedImages.userId, input.userId),
          isNull(generatedImages.deletedAt),
        ),
      )
      .for("update")
      .limit(1);

    if (!source) {
      throw new ImageUsageError("SOURCE_UNAVAILABLE");
    }

    // Daily period begins at 00:00 UTC.
    const now = new Date();

    const today = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    const [daily] = await tx
      .select({ total: count() })
      .from(imageEdits)
      .where(
        and(
          eq(imageEdits.userId, input.userId),
          gte(imageEdits.createdAt, today),
        ),
      );

    if ((daily?.total ?? 0) >= DAILY_EDIT_LIMIT) {
      throw new ImageUsageError("DAILY_LIMIT");
    }

    const [active] = await tx
      .select({ total: count() })
      .from(imageEdits)
      .where(
        and(
          eq(imageEdits.userId, input.userId),
          inArray(imageEdits.status, ["PENDING", "PROCESSING"]),
        ),
      );

    if ((active?.total ?? 0) >= ACTIVE_EDIT_LIMIT) {
      throw new ImageUsageError("CONCURRENCY_LIMIT");
    }

    const id = randomUUID();

    await tx.insert(imageEdits).values({
      id,
      userId: input.userId,
      sourceImageId: source.id,
      requestKey: input.requestKey,
      prompt: input.prompt,
      status: "PENDING",
    });

    return {
      id,
      status: "PENDING" as const,
      created: true as const,
    };
  });
}
