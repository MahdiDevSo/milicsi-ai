import { randomUUID } from "node:crypto";

import { del, put } from "@vercel/blob";

import { auth } from "@/lib/auth";

import { saveImage } from "@/features/images/server/repository";

import { readUpload } from "@/features/images/server/read-upload";

import {
  ImageValidationError,
  validateImage,
} from "@/features/images/server/validate-image";

export const runtime = "nodejs";

const HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

const EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

/**
 * Authenticated raw-image upload.
 *
 * Authentication, origin, file size, decoding and
 * ownership are enforced on the server.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json(
      { error: "Unauthorized." },
      { status: 401, headers: HEADERS },
    );
  }

  const appOrigin = process.env.BETTER_AUTH_URL;

  if (
    !appOrigin ||
    request.headers.get("origin") !== new URL(appOrigin).origin
  ) {
    return Response.json(
      { error: "Forbidden." },
      { status: 403, headers: HEADERS },
    );
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (
    contentType !== "image/png" &&
    contentType !== "image/jpeg" &&
    contentType !== "image/webp"
  ) {
    return Response.json(
      { error: "Unsupported image type." },
      { status: 415, headers: HEADERS },
    );
  }

  let source: Buffer;

  try {
    source = await readUpload(request);
  } catch {
    return Response.json(
      { error: "Invalid or oversized upload." },
      { status: 413, headers: HEADERS },
    );
  }

  let image: Awaited<ReturnType<typeof validateImage>>;

  try {
    image = await validateImage(source);

    if (image.mimeType !== contentType) {
      return Response.json(
        { error: "Image format mismatch." },
        { status: 415, headers: HEADERS },
      );
    }
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof ImageValidationError
            ? error.message
            : "Invalid image.",
      },
      { status: 400, headers: HEADERS },
    );
  }

  const id = randomUUID();
  const extension = EXTENSIONS[image.mimeType];

  const pathname = `images/uploads/${session.user.id}/${id}.${extension}`;

  let savedPath: string | null = null;

  try {
    const blob = await put(pathname, image.bytes, {
      access: "private",
      contentType: image.mimeType,
      addRandomSuffix: false,
      allowOverwrite: false,
    });

    savedPath = blob.pathname;

    await saveImage({
      id,
      userId: session.user.id,
      prompt: "User uploaded image",
      model: "user-upload",
      pathname: blob.pathname,
      mimeType: image.mimeType,
    });

    return Response.json(
      {
        id,
        prompt: "Uploaded image",
        url: `/api/images/${id}`,
      },
      { status: 201, headers: HEADERS },
    );
  } catch {
    if (savedPath) {
      try {
        await del(savedPath);
      } catch {
        console.error("Upload rollback failed.");
      }
    }

    return Response.json(
      { error: "Unable to save image." },
      { status: 500, headers: HEADERS },
    );
  }
}
