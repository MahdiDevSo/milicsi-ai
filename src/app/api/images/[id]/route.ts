import { get } from "@vercel/blob";
import { z } from "zod";

import { auth } from "@/lib/auth";

import { getImage } from "@/features/images/server/repository";
import { deleteOwnedImage } from "@/features/images/server/delete-image";

import {
  createImageDownloadName,
  getImageKind,
  isSupportedImageType,
} from "@/features/images/server/image-download";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A private image response must not be cached publicly.
const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

/**
 * GET /api/images/:id
 *
 * Default: Display an owned image inline.
 * ?download=1: Download it with a unique filename.
 *
 * This handler never modifies or deletes stored files.
 */
export async function GET(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  // 1. Require an authenticated session.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json(
      { error: "Unauthorized." },
      {
        status: 401,
        headers: PRIVATE_HEADERS,
      },
    );
  }

  // 2. Validate the image ID.
  const { id } = await context.params;

  if (!z.string().uuid().safeParse(id).success) {
    return Response.json(
      { error: "Invalid image ID." },
      {
        status: 400,
        headers: PRIVATE_HEADERS,
      },
    );
  }

  const url = new URL(request.url);
  const isDownload = url.searchParams.get("download") === "1";

  try {
    // 3. Verify ownership and exclude soft-deleted images.
    const image = await getImage(id, session.user.id);

    if (!image) {
      return Response.json(
        { error: "Image not found." },
        {
          status: 404,
          headers: PRIVATE_HEADERS,
        },
      );
    }

    // 4. Only serve allowed image formats.
    if (!isSupportedImageType(image.mimeType)) {
      return Response.json(
        { error: "Unsupported image format." },
        {
          status: 415,
          headers: PRIVATE_HEADERS,
        },
      );
    }

    // 5. Read from private Blob storage.
    const result = await get(image.pathname, {
      access: "private",
      useCache: false,
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return Response.json(
        { error: "Image unavailable." },
        {
          status: 404,
          headers: PRIVATE_HEADERS,
        },
      );
    }

    // Confirm that storage metadata matches our record.
    if (result.blob.contentType !== image.mimeType) {
      await result.stream.cancel();

      return Response.json(
        { error: "Image metadata mismatch." },
        {
          status: 502,
          headers: PRIVATE_HEADERS,
        },
      );
    }

    // 6. Determine the download filename.
    const kind = isDownload
      ? await getImageKind(image.id, session.user.id)
      : "original";

    const filename = createImageDownloadName({
      imageId: image.id,
      kind,
      mimeType: image.mimeType,
    });

    // 7. Attachment downloads; inline image previews.
    const disposition = isDownload ? "attachment" : "inline";

    return new Response(result.stream, {
      status: 200,
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": image.mimeType,
        "Content-Disposition": `${disposition}; filename="${filename}"`,
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    console.error("Private image delivery failed.");

    return Response.json(
      { error: "Unable to retrieve image." },
      {
        status: 500,
        headers: PRIVATE_HEADERS,
      },
    );
  }
}

/**
 * DELETE /api/images/:id
 *
 * Marks one owned image for deletion and removes its Blob
 * when safe. Image history is preserved.
 */
export async function DELETE(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  // Authenticate using the existing Better Auth session.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Protect this cookie-authenticated mutation against CSRF.
  const baseURL = process.env.BETTER_AUTH_URL;
  const origin = request.headers.get("origin");

  if (!baseURL || origin !== new URL(baseURL).origin) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await context.params;

  // Reject malformed IDs before touching the database.
  if (!z.string().uuid().safeParse(id).success) {
    return Response.json({ error: "Invalid image ID." }, { status: 400 });
  }

  try {
    const result = await deleteOwnedImage(id, session.user.id);

    if (result.status === "NOT_FOUND") {
      return Response.json({ error: "Image not found." }, { status: 404 });
    }

    if (result.status === "HAS_DEPENDENCIES") {
      return Response.json(
        {
          error: "This image is used by another edit and cannot be deleted.",
        },
        { status: 409 },
      );
    }

    if (result.status === "PENDING_CLEANUP") {
      return Response.json({ status: "PENDING_CLEANUP" }, { status: 202 });
    }

    return Response.json({
      status: "DELETED",
    });
  } catch {
    console.error("Image deletion failed.");

    return Response.json({ error: "Unable to delete image." }, { status: 500 });
  }
}
