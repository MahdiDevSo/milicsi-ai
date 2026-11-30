import { and, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db";
import { generatedImages } from "@/db/image-schema";
import { cleanupDeletedImage } from "@/features/images/server/delete-image";

export const runtime = "nodejs";

/**
 * Process a bounded batch of pending private Blob deletions.
 *
 * Invoke this route using a trusted scheduler.
 * Never expose it as an unauthenticated public operation.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const pending = await db
    .select({
      id: generatedImages.id,
      pathname: generatedImages.pathname,
    })
    .from(generatedImages)
    .where(
      and(
        isNotNull(generatedImages.deletedAt),
        isNull(generatedImages.blobDeletedAt),
      ),
    )
    .limit(20);

  let completed = 0;

  for (const image of pending) {
    const success = await cleanupDeletedImage(image);

    if (success) {
      completed += 1;
    }
  }

  return Response.json({
    processed: pending.length,
    completed,
    remainingInBatch: pending.length - completed,
  });
}
