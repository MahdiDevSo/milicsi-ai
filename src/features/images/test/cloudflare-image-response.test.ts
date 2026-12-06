import { beforeAll, describe, expect, it, vi } from "vitest";

import sharp from "sharp";

vi.mock("server-only", () => ({}));

import {
  detectImageType,
  MAX_IMAGE_BYTES,
  parseCloudflareImage,
} from "../server/cloudflare-image-response";

const MODEL = "@cf/black-forest-labs/flux-1-schnell";

let png: Buffer;
let jpeg: Buffer;
let webp: Buffer;

function jsonResponse(payload: unknown) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function binaryResponse(bytes: Buffer, mimeType: string) {
  return new Response(Uint8Array.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": mimeType,
    },
  });
}

beforeAll(async () => {
  const source = {
    create: {
      width: 64,
      height: 64,
      channels: 3 as const,
      background: "#7BD456",
    },
  };

  png = await sharp(source).png().toBuffer();

  jpeg = await sharp(source).jpeg().toBuffer();

  webp = await sharp(source).webp().toBuffer();
});

describe("Cloudflare image response", () => {
  it("decodes a valid JSON Base64 image", async () => {
    const response = jsonResponse({
      success: true,
      result: {
        image: png.toString("base64"),
      },
    });

    const result = await parseCloudflareImage(response, MODEL);

    expect(result.bytes).toEqual(png);
    expect(result.mimeType).toBe("image/png");
    expect(result.model).toBe(MODEL);
  });

  it("accepts binary PNG images", async () => {
    const result = await parseCloudflareImage(
      binaryResponse(png, "image/png"),
      MODEL,
    );

    expect(result.bytes).toEqual(png);
    expect(result.mimeType).toBe("image/png");
  });

  it("accepts binary JPEG images", async () => {
    const result = await parseCloudflareImage(
      binaryResponse(jpeg, "image/jpeg"),
      MODEL,
    );

    expect(result.bytes).toEqual(jpeg);
    expect(result.mimeType).toBe("image/jpeg");
  });

  it("accepts binary WebP images", async () => {
    const result = await parseCloudflareImage(
      binaryResponse(webp, "image/webp"),
      MODEL,
    );

    expect(result.bytes).toEqual(webp);
    expect(result.mimeType).toBe("image/webp");
  });

  it("rejects malformed JSON", async () => {
    const response = new Response("{invalid-json", {
      headers: {
        "Content-Type": "application/json",
      },
    });

    await expect(parseCloudflareImage(response, MODEL)).rejects.toThrow(
      "Invalid provider JSON response.",
    );
  });

  it("rejects unsuccessful provider responses", async () => {
    await expect(
      parseCloudflareImage(
        jsonResponse({
          success: false,
          result: {},
        }),
        MODEL,
      ),
    ).rejects.toThrow();
  });

  it("rejects missing image data", async () => {
    await expect(
      parseCloudflareImage(
        jsonResponse({
          success: true,
          result: {},
        }),
        MODEL,
      ),
    ).rejects.toThrow();
  });

  it("rejects invalid Base64 encoding", async () => {
    await expect(
      parseCloudflareImage(
        jsonResponse({
          success: true,
          result: {
            image: "!!!!",
          },
        }),
        MODEL,
      ),
    ).rejects.toThrow("Invalid image encoding.");
  });

  it("rejects unsupported image signatures", async () => {
    const bytes = Buffer.from("not-an-image");

    await expect(
      parseCloudflareImage(
        jsonResponse({
          success: true,
          result: {
            image: bytes.toString("base64"),
          },
        }),
        MODEL,
      ),
    ).rejects.toThrow("Unsupported image format.");
  });

  it("rejects a binary MIME type mismatch", async () => {
    await expect(
      parseCloudflareImage(binaryResponse(png, "image/jpeg"), MODEL),
    ).rejects.toThrow("Generated image type mismatch.");
  });

  it("rejects empty responses", async () => {
    const response = new Response(new Uint8Array(), {
      headers: {
        "Content-Type": "image/png",
      },
    });

    await expect(parseCloudflareImage(response, MODEL)).rejects.toThrow(
      "Empty image provider response.",
    );
  });

  it("rejects oversized binary images", async () => {
    const bytes = Buffer.alloc(MAX_IMAGE_BYTES + 1);

    await expect(
      parseCloudflareImage(binaryResponse(bytes, "image/png"), MODEL),
    ).rejects.toThrow("Image response too large.");
  });

  it("rejects oversized JSON responses", async () => {
    const response = new Response("{}", {
      headers: {
        "Content-Type": "application/json",
        "Content-Length": String(21 * 1024 * 1024),
      },
    });

    await expect(parseCloudflareImage(response, MODEL)).rejects.toThrow(
      "Image response too large.",
    );
  });

  it("rejects unsupported response content types", async () => {
    const response = new Response("<html>Error</html>", {
      headers: {
        "Content-Type": "text/html",
      },
    });

    await expect(parseCloudflareImage(response, MODEL)).rejects.toThrow(
      "Unsupported provider response type.",
    );
  });

  it.each([401, 403, 404, 429, 500, 503])(
    "handles provider HTTP %i",
    async (status) => {
      const response = new Response(null, { status });

      await expect(parseCloudflareImage(response, MODEL)).rejects.toThrow(
        `HTTP ${status}`,
      );
    },
  );
});

describe("Image type detection", () => {
  it("detects PNG signatures", () => {
    expect(detectImageType(png)).toBe("image/png");
  });

  it("detects JPEG signatures", () => {
    expect(detectImageType(jpeg)).toBe("image/jpeg");
  });

  it("detects WebP signatures", () => {
    expect(detectImageType(webp)).toBe("image/webp");
  });

  it("rejects invalid image data", () => {
    expect(() => detectImageType(Buffer.from("invalid"))).toThrow(
      "Unsupported image format.",
    );
  });
});
