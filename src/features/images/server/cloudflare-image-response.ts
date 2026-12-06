import "server-only";

import { z } from "zod";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const MAX_RESPONSE_BYTES = 20 * 1024 * 1024;

const MAX_BASE64_LENGTH = Math.ceil(MAX_IMAGE_BYTES / 3) * 4;

// Validate the Cloudflare response.
const imageResponseSchema = z.object({
  success: z.literal(true),

  result: z.object({
    image: z.string().min(1).max(MAX_BASE64_LENGTH),
  }),
});

// Detect supported file formats using image signatures.
export function detectImageType(bytes: Buffer) {
  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return "image/png" as const;
  }

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg" as const;
  }

  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp" as const;
  }

  throw new Error("Unsupported image format.");
}

/**
 * Reads the response without exceeding the
 * response size limit.
 */
async function readImageResponse(
  response: Response,
  maxBytes = MAX_RESPONSE_BYTES,
) {
  const contentLength = Number(response.headers.get("content-length") ?? 0);

  if (contentLength > maxBytes) {
    await response.body?.cancel();

    throw new Error("Image response too large.");
  }

  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("Empty image provider response.");
  }

  const chunks: Uint8Array[] = [];

  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();

        throw new Error("Image response too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) {
    throw new Error("Empty image provider response.");
  }

  return Buffer.concat(chunks, totalBytes);
}

/**
 * Validates and decodes a Cloudflare image response.
 *
 * Supports JSON Base64 and binary image responses.
 */
export async function parseCloudflareImage(response: Response, model: string) {
  const contentType = response.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  // Log safe provider diagnostics during development.
  if (process.env.NODE_ENV === "development") {
    console.info("Cloudflare image response:", {
      status: response.status,
      contentType,
      model,
    });
  }

  if (!response.ok) {
    // Never log credentials or image contents.
    console.error("Cloudflare image provider status:", {
      status: response.status,
      model,
    });

    await response.body?.cancel();

    throw new Error(`Image provider failed: HTTP ${response.status}.`);
  }

  let bytes: Buffer;

  // Handle binary image responses.
  if (
    contentType === "image/png" ||
    contentType === "image/jpeg" ||
    contentType === "image/webp"
  ) {
    bytes = await readImageResponse(response, MAX_IMAGE_BYTES);

    if (detectImageType(bytes) !== contentType) {
      throw new Error("Generated image type mismatch.");
    }
  } else if (contentType === "application/json") {
    // Handle JSON Base64 responses.
    const rawResponse = await readImageResponse(response);

    let payload: unknown;

    try {
      payload = JSON.parse(rawResponse.toString("utf8"));
    } catch {
      throw new Error("Invalid provider JSON response.");
    }

    // Validate the Cloudflare response structure.
    const parsed = imageResponseSchema.safeParse(payload);

    if (!parsed.success) {
      if (process.env.NODE_ENV === "development") {
        console.error(
          "Cloudflare response validation failed:",
          parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            code: issue.code,
          })),
        );
      }

      throw new Error("Invalid Cloudflare response format.");
    }

    const encodedImage = parsed.data.result.image;

    // Reject invalid Base64 content before decoding.
    if (
      encodedImage.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedImage)
    ) {
      throw new Error("Invalid image encoding.");
    }

    bytes = Buffer.from(encodedImage, "base64");
  } else {
    await response.body?.cancel();

    throw new Error("Unsupported provider response type.");
  }

  // Limit stored image size to 10 MiB.
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid generated image size.");
  }

  const mimeType = detectImageType(bytes);

  return {
    bytes,
    mimeType,
    model,
  };
}
