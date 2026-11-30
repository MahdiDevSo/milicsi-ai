
import { randomUUID } from "node:crypto";

import { del, put } from "@vercel/blob";

import { auth } from "@/lib/auth";
import { saveImage } from "@/features/images/server/repository";
import { detectImageType } from "@/features/images/server/edit-image";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 1024 * 1024;

const extensions = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

export async function POST(request: Request) {
  // Verify the authenticated user.
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json(
      { error: "Unauthorized." },
      { status: 401 },
    );
  }

  // Only accept requests from our application.
  const baseURL = process.env.BETTER_AUTH_URL;
  const origin = request.headers.get("origin");

  if (!baseURL || origin !== new URL(baseURL).origin) {
    return Response.json(
      { error: "Forbidden." },
      { status: 403 },
    );
  }

  // Reject obviously oversized requests early.
  const declaredLength = Number(
    request.headers.get("content-length"),
  );

  if (
    Number.isFinite(declaredLength) &&
    declaredLength > MAX_REQUEST_BYTES
  ) {
    return Response.json(
      { error: "Upload exceeds the allowed size." },
      { status: 413 },
    );
  }

  const contentType = request.headers.get("content-type");

  if (!contentType?.startsWith("multipart/form-data")) {
    return Response.json(
      { error: "Expected multipart/form-data." },
      { status: 415 },
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return Response.json(
      { error: "Invalid upload request." },
      { status: 400 },
    );
  }

  const file = form.get("file");

  if (!(file instanceof File)) {
    return Response.json(
      { error: "Image file is required." },
      { status: 400 },
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return Response.json(
      { error: "Image must be between 1 byte and 10 MB." },
      { status: 413 },
    );
  }

  // Validate actual image signature, not filename alone.
  const bytes = Buffer.from(await file.arrayBuffer());

  let mimeType: ReturnType<typeof detectImageType>;

  try {
    mimeType = detectImageType(bytes);
  } catch {
    return Response.json(
      { error: "Unsupported image format." },
      { status: 415 },
    );
  }

  if (file.type !== mimeType) {
    return Response.json(
      { error: "Image type does not match its content." },
      { status: 415 },
    );
  }

  const id = randomUUID();
  const pathname = `images/uploads/${id}.${extensions[mimeType]}`;

  let uploadedPath: string | undefined;

  try {
    // Preserve the original in private storage.
    const blob = await put(pathname, bytes, {
      access: "private",
      contentType: mimeType,
    });

    uploadedPath = blob.pathname;

    // Reuse existing generated_images metadata table.
    await saveImage({
      id,
      userId: session.user.id,
      prompt: "User uploaded image",
      model: "user-upload",
      pathname: blob.pathname,
      mimeType,
    });

    return Response.json(
      {
        id,
        prompt: file.name,
        url: `/api/images/${id}`,
      },
      { status: 201 },
    );
  } catch {
    // Avoid leaving an orphaned Blob on database failure.
    if (uploadedPath) {
      await del(uploadedPath).catch(() => {
        console.error("Upload cleanup failed.");
      });
    }

    return Response.json(
      { error: "Unable to upload image." },
      { status: 500 },
    );
  }
}
