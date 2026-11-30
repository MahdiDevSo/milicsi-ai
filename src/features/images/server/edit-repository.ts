import { randomUUID } from "node:crypto";
import { and, eq, desc, isNull } from "drizzle-orm";

import { db } from "@/db";
import { imageEdits } from "@/db/image-edit-schema";
import { generatedImages } from "@/db/image-schema";

/**
 * Create an editing job only while its source is active.
 *
 * Locking the same image row as the deletion service
 * prevents new edit jobs from racing with deletion.
 */
export async function createImageEdit(input: {
  userId: string;
  sourceImageId: string;
  prompt: string;
}) {
  return db.transaction(async (tx) => {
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
      throw new Error("Source image is unavailable.");
    }

    const id = randomUUID();

    await tx.insert(imageEdits).values({
      id,
      userId: input.userId,
      sourceImageId: source.id,
      prompt: input.prompt,
      status: "PENDING",
    });

    return id;
  });
}

// Record the current editing status.
export async function updateImageEditStatus(
  id: string,
  userId: string,
  status: "PROCESSING" | "FAILED",
) {
  await db
    .update(imageEdits)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(and(eq(imageEdits.id, id), eq(imageEdits.userId, userId)));
}

// Save the edited image and complete the job atomically.
export async function completeImageEdit(input: {
  editId: string;
  userId: string;
  imageId: string;
  prompt: string;
  model: string;
  pathname: string;
  mimeType: string;
}) {
  await db.transaction(async (tx) => {
    await tx.insert(generatedImages).values({
      id: input.imageId,
      userId: input.userId,
      prompt: input.prompt,
      model: input.model,
      pathname: input.pathname,
      mimeType: input.mimeType,
    });

    const [updated] = await tx
      .update(imageEdits)
      .set({
        outputImageId: input.imageId,
        status: "COMPLETED",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(imageEdits.id, input.editId),
          eq(imageEdits.userId, input.userId),
          eq(imageEdits.status, "PROCESSING"),
        ),
      )
      .returning({ id: imageEdits.id });

    if (!updated) {
      throw new Error("Image editing job is not processing.");
    }
  });
}

// Load recent editing operations for the authenticated user.
export async function listImageEdits(userId: string) {
  return db
    .select({
      id: imageEdits.id,
      sourceImageId: imageEdits.sourceImageId,
      outputImageId: imageEdits.outputImageId,
      prompt: imageEdits.prompt,
      status: imageEdits.status,
      createdAt: imageEdits.createdAt,
    })
    .from(imageEdits)
    .where(eq(imageEdits.userId, userId))
    .orderBy(desc(imageEdits.createdAt))
    .limit(20);
}
