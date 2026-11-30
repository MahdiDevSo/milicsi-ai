import "server-only";

import { MAX_IMAGE_BYTES } from "./validate-image";

/**
 * Read a raw binary request with a strict byte limit.
 *
 * Does not trust Content-Length alone.
 */
export async function readUpload(request: Request): Promise<Buffer> {
  if (!request.body) {
    throw new Error("Missing upload body.");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size > MAX_IMAGE_BYTES) {
        await reader.cancel();
        throw new Error("Upload too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  if (size === 0) {
    throw new Error("Empty image.");
  }

  return Buffer.concat(chunks, size);
}
