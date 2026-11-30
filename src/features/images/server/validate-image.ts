import "server-only";

import sharp from "sharp";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 8192;
export const MAX_IMAGE_PIXELS = 24_000_000;

export type SafeImage = {
  bytes: Buffer;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  width: number;
  height: number;
};

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

/**
 * Decode and normalize user-supplied raster images.
 *
 * Reject unsupported formats, oversized dimensions,
 * corrupt files and unsafe decompression workloads.
 *
 * The output is re-encoded as PNG, JPEG or WebP.
 */
export async function validateImage(input: Buffer): Promise<SafeImage> {
  if (input.byteLength === 0 || input.byteLength > MAX_IMAGE_BYTES) {
    throw new ImageValidationError("Invalid image size.");
  }

  try {
    const decoder = sharp(input, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: "error",
      animated: false,
    });

    const metadata = await decoder.metadata();

    const allowed = new Set(["png", "jpeg", "webp"]);

    if (!metadata.format || !allowed.has(metadata.format)) {
      throw new ImageValidationError("Unsupported image format.");
    }

    const { width, height } = metadata;

    if (
      !width ||
      !height ||
      width > MAX_IMAGE_DIMENSION ||
      height > MAX_IMAGE_DIMENSION ||
      width * height > MAX_IMAGE_PIXELS
    ) {
      throw new ImageValidationError(
        "Image dimensions exceed the allowed limits.",
      );
    }

    // Normalize orientation and remove optional metadata.
    const normalized = decoder.rotate();

    let bytes: Buffer;
    let mimeType: SafeImage["mimeType"];

    switch (metadata.format) {
      case "png":
        bytes = await normalized.png().toBuffer();
        mimeType = "image/png";
        break;

      case "jpeg":
        bytes = await normalized.jpeg({ quality: 90 }).toBuffer();
        mimeType = "image/jpeg";
        break;

      case "webp":
        bytes = await normalized.webp({ quality: 90 }).toBuffer();
        mimeType = "image/webp";
        break;

      default:
        throw new ImageValidationError("Unsupported image format.");
    }

    // Re-encoding may produce a larger file.
    if (bytes.byteLength > MAX_IMAGE_BYTES) {
      throw new ImageValidationError(
        "Normalized image exceeds the size limit.",
      );
    }

    const result = await sharp(bytes).metadata();

    if (!result.width || !result.height) {
      throw new ImageValidationError("Unable to verify normalized image.");
    }

    return {
      bytes,
      mimeType,
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    if (error instanceof ImageValidationError) {
      throw error;
    }

    throw new ImageValidationError("Invalid or corrupted image.");
  }
}
