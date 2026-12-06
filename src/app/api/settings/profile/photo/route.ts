import { randomUUID } from "node:crypto";

import { del, put } from "@vercel/blob";
import sharp from "sharp";

import { auth } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_REQUEST_BYTES = 3 * 1024 * 1024;
const MAX_INPUT_PIXELS = 40_000_000;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/**
 * Reject cross-origin requests.
 */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

/**
 * Only recognize private avatars owned by this user.
 */
function isOwnedAvatarUrl(
  imageUrl: string | null | undefined,
  userId: string,
): boolean {
  if (!imageUrl) return false;

  try {
    const url = new URL(imageUrl);

    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".private.blob.vercel-storage.com") &&
      url.pathname.startsWith(`/avatars/${encodeURIComponent(userId)}/`)
    );
  } catch {
    return false;
  }
}

/**
 * Delete only owned Blob avatars.
 * Never delete external OAuth profile images.
 */
async function deleteOwnedAvatar(
  imageUrl: string | null | undefined,
  userId: string,
): Promise<void> {
  if (!imageUrl || !isOwnedAvatarUrl(imageUrl, userId)) {
    return;
  }

  try {
    await del(imageUrl);
  } catch {
    console.error("Unable to clean up profile photo.");
  }
}

/**
 * Upload or replace the authenticated user's photo.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  const session = await auth.api.getSession({
    headers: request.headers,
    query: {
      disableCookieCache: true,
    },
  });

  if (!session) {
    return jsonError("Unauthorized.", 401);
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return jsonError("Expected multipart form data.", 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");

  if (!Number.isFinite(contentLength) || contentLength > MAX_REQUEST_BYTES) {
    return jsonError("Request is too large.", 413);
  }

  let file: FormDataEntryValue | null;

  try {
    const formData = await request.formData();
    file = formData.get("file");
  } catch {
    return jsonError("Invalid upload request.", 400);
  }

  if (!(file instanceof File)) {
    return jsonError("Select a valid image.", 400);
  }

  if (
    file.size === 0 ||
    file.size > MAX_FILE_BYTES ||
    !ALLOWED_TYPES.has(file.type)
  ) {
    return jsonError("Use a JPG, PNG or WebP image under 2 MB.", 400);
  }

  let optimizedImage: Buffer;

  try {
    const bytes = Buffer.from(await file.arrayBuffer());

    const image = sharp(bytes, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    });

    const metadata = await image.metadata();

    if (
      !metadata.width ||
      !metadata.height ||
      !ALLOWED_FORMATS.has(metadata.format ?? "")
    ) {
      return jsonError("Invalid image content.", 400);
    }

    optimizedImage = await image
      .rotate()
      .resize(256, 256, {
        fit: "cover",
        position: "attention",
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return jsonError("The selected image could not be processed.", 400);
  }

  const userId = session.user.id;
  const previousImage = session.user.image;

  let newImageUrl: string | null = null;

  try {
    const blob = await put(
      `avatars/${encodeURIComponent(userId)}/${randomUUID()}.webp`,
      optimizedImage,
      {
        access: "private",
        contentType: "image/webp",
        addRandomSuffix: true,
      },
    );

    newImageUrl = blob.url;

    await auth.api.updateUser({
      body: {
        image: newImageUrl,
      },
      headers: request.headers,
    });
  } catch {
    await deleteOwnedAvatar(newImageUrl, userId);

    return jsonError("Unable to save your profile photo.", 500);
  }

  if (previousImage !== newImageUrl) {
    await deleteOwnedAvatar(previousImage, userId);
  }

  return Response.json(
    {
      success: true,
      image: newImageUrl,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

/**
 * Remove the authenticated user's profile photo.
 */
export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  const session = await auth.api.getSession({
    headers: request.headers,
    query: {
      disableCookieCache: true,
    },
  });

  if (!session) {
    return jsonError("Unauthorized.", 401);
  }

  const previousImage = session.user.image;

  if (!previousImage) {
    return Response.json(
      {
        success: true,
        image: null,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  try {
    await auth.api.updateUser({
      body: {
        image: null,
      },
      headers: request.headers,
    });
  } catch {
    return jsonError("Unable to remove your profile photo.", 500);
  }

  await deleteOwnedAvatar(previousImage, session.user.id);

  return Response.json(
    {
      success: true,
      image: null,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
