import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { imageEdits } from "@/db/image-edit-schema";

export type ImageMimeType = "image/png" | "image/jpeg" | "image/webp";

export type ImageKind = "original" | "edited";

// Use trusted metadata to determine the file extension.
const EXTENSIONS: Record<ImageMimeType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * Only allow image formats supported by Milicsi AI.
 */
export function isSupportedImageType(value: string): value is ImageMimeType {
  return Object.hasOwn(EXTENSIONS, value);
}

/**
 * Generate a predictable, unique filename for each image ID.
 *
 * The UUID is supplied by our database, never by a filename
 * uploaded by an untrusted user.
 */
export function createImageDownloadName(input: {
  imageId: string;
  kind: ImageKind;
  mimeType: ImageMimeType;
}): string {
  const extension = EXTENSIONS[input.mimeType];

  return `milicsi-${input.kind}-${input.imageId}.${extension}`;
}

/**
 * Determine whether an image was produced by an editing job.
 *
 * If an image is an output of a completed edit, label it
 * "edited". Otherwise it is an original generated/uploaded
 * image for download-naming purposes.
 */
export async function getImageKind(
  imageId: string,
  userId: string,
): Promise<ImageKind> {
  const [edit] = await db
    .select({ id: imageEdits.id })
    .from(imageEdits)
    .where(
      and(
        eq(imageEdits.outputImageId, imageId),
        eq(imageEdits.userId, userId),
        eq(imageEdits.status, "COMPLETED"),
      ),
    )
    .limit(1);

  return edit ? "edited" : "original";
}
