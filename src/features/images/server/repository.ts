import "server-only";

import { and, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { generatedImages } from "@/db/image-schema";

// Save a generated image record.
export async function saveImage(image: typeof generatedImages.$inferInsert) {
  await db.insert(generatedImages).values(image);
}

// Load the latest 30 active images owned by one user.
export async function listImages(userId: string) {
  return db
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
    .limit(30);
}

// Load an active image only when the user owns it.
export async function getImage(id: string, userId: string) {
  const [image] = await db
    .select()
    .from(generatedImages)
    .where(
      and(
        eq(generatedImages.id, id),
        eq(generatedImages.userId, userId),
        isNull(generatedImages.deletedAt),
      ),
    )
    .limit(1);

  return image ?? null;
}
