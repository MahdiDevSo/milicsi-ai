import { randomUUID } from "node:crypto";

import { get, put, del } from "@vercel/blob";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { getImage } from "@/features/images/server/repository";
import {
  detectImageType,
  editImage,
} from "@/features/images/server/edit-image";

import {
  createImageEdit,
  updateImageEditStatus,
  completeImageEdit,
} from "@/features/images/server/edit-repository";

export const runtime = "nodejs";
export const maxDuration = 180;

const MAX_SOURCE_BYTES = 10 * 1024 * 1024;

// Accept existing owned images only.
const requestSchema = z
  .object({
    sourceImageId: z.string().uuid(),
    prompt: z.string().trim().min(5).max(2000),
  })
  .strict();

// Read a private file without exceeding our memory budget.
async function readSourceImage(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      total += value.byteLength;

      if (total > MAX_SOURCE_BYTES) {
        await reader.cancel();
        throw new Error("Source image is too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = Buffer.concat(chunks);
  const mimeType = detectImageType(bytes);

  return { bytes, mimeType };
}

export async function POST(request: Request) {
  let editId: string | undefined;
  let uploadedPath: string | undefined;

  // 1. Authenticate the user.
  let session;

  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch {
    return Response.json(
      { error: "Authentication unavailable." },
      { status: 503 },
    );
  }

  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const userId = session.user.id;

  // 2. Validate same-origin requests.
  const baseURL = process.env.BETTER_AUTH_URL;

  if (!baseURL || request.headers.get("origin") !== new URL(baseURL).origin) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  // 3. Require JSON.
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return Response.json(
      { error: "Unsupported content type." },
      { status: 415 },
    );
  }

  // 4. Validate the request body.
  let body: unknown;

  try {
    const raw = await request.text();

    if (raw.length > 5_000) {
      return Response.json({ error: "Request too large." }, { status: 413 });
    }

    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid image editing request." },
      { status: 400 },
    );
  }

  try {
    // 5. Verify ownership of the source image.
    const source = await getImage(parsed.data.sourceImageId, userId);

    if (!source) {
      return Response.json({ error: "Image not found." }, { status: 404 });
    }

    // 6. Load the source from private Blob storage.
    const blob = await get(source.pathname, {
      access: "private",
    });

    if (!blob || blob.statusCode !== 200) {
      return Response.json(
        { error: "Source image unavailable." },
        { status: 404 },
      );
    }

    const sourceImage = await readSourceImage(blob.stream);

    if (sourceImage.mimeType !== source.mimeType) {
      throw new Error("Stored image format mismatch.");
    }

    // 7. Create a tracked editing operation.
    editId = await createImageEdit({
      userId,
      sourceImageId: source.id,
      prompt: parsed.data.prompt,
    });

    await updateImageEditStatus(editId, userId, "PROCESSING");

    // 8. Request a new edited image.
    const result = await editImage({
      prompt: parsed.data.prompt,
      sourceBytes: sourceImage.bytes,
    });

    const outputId = randomUUID();

    const extensions = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };

    const extension = extensions[result.mimeType];

    // 9. Save the edited output as a new private file.
    const uploaded = await put(
      `images/edits/${outputId}.${extension}`,
      result.bytes,
      {
        access: "private",
        contentType: result.mimeType,
      },
    );

    uploadedPath = uploaded.pathname;

    // 10. Save output metadata and complete the operation.
    await completeImageEdit({
      editId,
      userId,
      imageId: outputId,
      prompt: parsed.data.prompt,
      model: result.model,
      pathname: uploaded.pathname,
      mimeType: result.mimeType,
    });

    uploadedPath = undefined;

    return Response.json(
      {
        editId,
        sourceImageId: source.id,
        image: {
          id: outputId,
          url: `/api/images/${outputId}`,
        },
        status: "COMPLETED",
      },
      { status: 201 },
    );
  } catch {
    // Clean up a new Blob if database persistence failed.
    if (uploadedPath) {
      try {
        await del(uploadedPath);
      } catch {
        console.error("Edited image cleanup failed.");
      }
    }

    // Record failure without exposing provider details.
    if (editId && userId) {
      try {
        await updateImageEditStatus(editId, userId, "FAILED");
      } catch {
        console.error("Failed to update image edit status.");
      }
    }

    return Response.json(
      { error: "Unable to edit image. Please try again." },
      { status: 500 },
    );
  }
}
