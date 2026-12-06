import { randomUUID } from "node:crypto";

import { put, del } from "@vercel/blob";
import { z } from "zod";

import { guardAiRequest } from "@/lib/security/ai-guard";

import { generateImage } from "@/features/images/server/generate-image";
import { saveImage } from "@/features/images/server/repository";

export const runtime = "nodejs";
export const maxDuration = 120;

// Validate incoming image prompts.
const requestSchema = z
  .object({
    prompt: z.string().trim().min(5).max(2000),
  })
  .strict();

export async function POST(request: Request) {
  let uploadedPath: string | undefined;

  try {
    // 1. Verify the request origin.
    const baseURL = process.env.BETTER_AUTH_URL;

    if (!baseURL || request.headers.get("origin") !== new URL(baseURL).origin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Authenticate and enforce distributed AI rate limits.
    const guard = await guardAiRequest(request, "image-generate");

    if (guard.error) {
      return guard.error;
    }

    const userId = guard.userId;

    // 3. Validate the prompt.
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Enter a prompt of 5 to 2000 characters." },
        { status: 400 },
      );
    }

    const { prompt } = parsed.data;

    // 4. Generate the image using Cloudflare.
    const image = await generateImage(prompt);
    const id = randomUUID();

    const extensions = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };

    const extension = extensions[image.mimeType];

    // 5. Upload image bytes to private storage.
    const blob = await put(`images/${id}.${extension}`, image.bytes, {
      access: "private",
      contentType: image.mimeType,
    });

    uploadedPath = blob.pathname;

    // 6. Save image metadata for the authenticated user.
    await saveImage({
      id,
      userId,
      prompt,
      model: image.model,
      pathname: blob.pathname,
      mimeType: image.mimeType,
    });

    uploadedPath = undefined;

    // 7. Return the protected image URL.
    return Response.json(
      {
        id,
        prompt,
        url: `/api/images/${id}`,
      },
      { status: 201 },
    );
  } catch {
    // Attempt cleanup if saving metadata failed.
    if (uploadedPath) {
      await del(uploadedPath).catch(() => {
        console.error("Image storage cleanup failed.");
      });
    }

    return Response.json(
      { error: "Unable to generate image. Please try again." },
      { status: 500 },
    );
  }
}
