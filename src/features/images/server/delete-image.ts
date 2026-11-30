import { del } from "@vercel/blob";
import { and, eq, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db";
import { generatedImages } from "@/db/image-schema";
import { imageEdits } from "@/db/image-edit-schema";

type DeleteResult =
  | { status: "NOT_FOUND" }
  | { status: "HAS_DEPENDENCIES" }
  | { status: "DELETED" }
  | { status: "PENDING_CLEANUP" };

/**
 * Delete a private Blob that has already been marked
 * for deletion in the database.
 *
 * The database record remains as a tombstone to
 * preserve edit history and support retry.
 */
export async function cleanupDeletedImage(input: {
  id: string;
  pathname: string;
}): Promise<boolean> {
  try {
    // Delete using the server-side Blob token.
    await del(input.pathname);

    // Mark physical cleanup as completed.
    await db
      .update(generatedImages)
      .set({
        blobDeletedAt: new Date(),
      })
      .where(
        and(
          eq(generatedImages.id, input.id),
          isNotNull(generatedImages.deletedAt),
          isNull(generatedImages.blobDeletedAt),
        ),
      );

    return true;
  } catch {
    console.error("Image Blob cleanup failed.");

    // A retry can resume from the database tombstone.
    return false;
  }
}

/**
 * Mark one owned image for deletion.
 *
 * Images used as a source by another edit are protected.
 * The original and other saved versions remain untouched.
 */
export async function deleteOwnedImage(
  imageId: string,
  userId: string,
): Promise<DeleteResult> {
  const marked = await db.transaction(async (tx) => {
    // Lock the image while evaluating dependencies.
    const [image] = await tx
      .select({
        id: generatedImages.id,
        pathname: generatedImages.pathname,
        deletedAt: generatedImages.deletedAt,
        blobDeletedAt: generatedImages.blobDeletedAt,
      })
      .from(generatedImages)
      .where(
        and(
          eq(generatedImages.id, imageId),
          eq(generatedImages.userId, userId),
        ),
      )
      .for("update")
      .limit(1);

    if (!image) {
      return { status: "NOT_FOUND" as const };
    }

    // An already deleted image may still need Blob cleanup.
    if (image.deletedAt) {
      return {
        status: "READY" as const,
        id: image.id,
        pathname: image.pathname,
        alreadyCleaned: Boolean(image.blobDeletedAt),
      };
    }

    // Do not delete an image used by another edit.
    // Keep the full version lineage intact.
    const [dependentEdit] = await tx
      .select({ id: imageEdits.id })
      .from(imageEdits)
      .where(eq(imageEdits.sourceImageId, imageId))
      .limit(1);

    if (dependentEdit) {
      return { status: "HAS_DEPENDENCIES" as const };
    }

    // Make the image immediately unavailable to users.
    await tx
      .update(generatedImages)
      .set({
        deletedAt: new Date(),
      })
      .where(eq(generatedImages.id, imageId));

    return {
      status: "READY" as const,
      id: image.id,
      pathname: image.pathname,
      alreadyCleaned: false,
    };
  });

  if (marked.status === "NOT_FOUND") {
    return { status: "NOT_FOUND" };
  }

  if (marked.status === "HAS_DEPENDENCIES") {
    return { status: "HAS_DEPENDENCIES" };
  }

  if (marked.alreadyCleaned) {
    return { status: "DELETED" };
  }

  // Storage cleanup occurs after the database transaction.
  const cleaned = await cleanupDeletedImage({
    id: marked.id,
    pathname: marked.pathname,
  });

  return {
    status: cleaned ? "DELETED" : "PENDING_CLEANUP",
  };
}
