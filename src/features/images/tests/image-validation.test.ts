// @vitest-environment node

import sharp from "sharp";

import { describe, expect, it, vi } from "vitest";

import {
  ImageValidationError,
  MAX_IMAGE_BYTES,
  validateImage,
} from "../server/validate-image";

vi.mock("server-only", () => ({}));

describe("validateImage", () => {
  it("accepts and normalizes a valid PNG", async () => {
    const image = await sharp({
      create: {
        width: 200,
        height: 100,
        channels: 3,
        background: "#7BD456",
      },
    })
      .png()
      .toBuffer();

    const result = await validateImage(image);

    expect(result.mimeType).toBe("image/png");
    expect(result.width).toBe(200);
    expect(result.height).toBe(100);
    expect(result.bytes.length).toBeGreaterThan(0);
  });

  it("rejects empty files", async () => {
    await expect(validateImage(Buffer.alloc(0))).rejects.toBeInstanceOf(
      ImageValidationError,
    );
  });

  it("rejects oversized files", async () => {
    await expect(
      validateImage(Buffer.alloc(MAX_IMAGE_BYTES + 1)),
    ).rejects.toThrow("Invalid image size.");
  });

  it("rejects non-image content", async () => {
    await expect(
      validateImage(Buffer.from("<script>alert(1)</script>")),
    ).rejects.toThrow("Invalid or corrupted image.");
  });

  it("rejects images exceeding the dimension limit", async () => {
    const image = await sharp({
      create: {
        width: 9000,
        height: 100,
        channels: 3,
        background: "#ffffff",
      },
    })
      .png()
      .toBuffer();

    await expect(validateImage(image)).rejects.toThrow(
      "Image dimensions exceed the allowed limits.",
    );
  });
});
