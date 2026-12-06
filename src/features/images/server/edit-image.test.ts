// @vitest-environment node

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { detectImageType } from "./edit-image";

describe("detectImageType", () => {
  it("accepts a PNG signature", () => {
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    expect(detectImageType(png)).toBe("image/png");
  });

  it("accepts a JPEG signature", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

    expect(detectImageType(jpeg)).toBe("image/jpeg");
  });

  it("rejects unsupported content", () => {
    const invalid = Buffer.from("<svg></svg>");

    expect(() => detectImageType(invalid)).toThrow("Unsupported image format.");
  });
});
