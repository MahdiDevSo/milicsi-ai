import "server-only";

import { z } from "zod";

// Validate the provider response.
const imageResponseSchema = z.object({
  data: z
    .array(
      z.object({
        b64_json: z.string().min(1).max(13_981_016),
        media_type: z.enum(["image/png", "image/jpeg", "image/webp"]),
      }),
    )
    .min(1),
});

// Generate a single image using OpenRouter.
export async function generateImage(prompt: string) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_IMAGE_MODEL;

  if (!apiKey || !model) {
    throw new Error("Image generation is not configured.");
  }

  const response = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",

    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      model,
      prompt,
      aspect_ratio: "1:1",
      resolution: "1K",
    }),

    signal: AbortSignal.timeout(90_000),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error("Image provider status:", response.status);
    throw new Error("Image generation failed.");
  }

  const result = imageResponseSchema.parse(await response.json());

  const image = result.data[0];
  const bytes = Buffer.from(image.b64_json, "base64");

  // Limit stored image size to 10 MiB.
  if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) {
    throw new Error("Invalid generated image size.");
  }

  return {
    bytes,
    mimeType: image.media_type,
    model,
  };
}
