import { z } from "zod";

/**
 * Validate the uploaded image metadata returned by our API.
 */
export const imageItemSchema = z.object({
  id: z.string().uuid(),
  prompt: z.string(),
  url: z.string().startsWith("/api/images/"),
});

/**
 * Validate a completed AI editing response.
 *
 * Do not trust JSON responses solely because our server sent them.
 */
export const imageEditResponseSchema = z.object({
  editId: z.string().uuid(),
  sourceImageId: z.string().uuid(),
  image: z.object({
    id: z.string().uuid(),
    url: z.string().startsWith("/api/images/"),
  }),
  status: z.literal("COMPLETED"),
});
