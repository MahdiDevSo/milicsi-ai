import { describe, expect, it, vi } from "vitest";

// No database connection is needed for filename tests.
vi.mock("@/db", () => ({
  db: {},
}));

import {
  createImageDownloadName,
  isSupportedImageType,
} from "../server/image-download";

const originalId = "11111111-1111-4111-8111-111111111111";

const editedId = "22222222-2222-4222-8222-222222222222";

describe("Image download filenames", () => {
  it("generates an original PNG filename", () => {
    expect(
      createImageDownloadName({
        imageId: originalId,
        kind: "original",
        mimeType: "image/png",
      }),
    ).toBe(`milicsi-original-${originalId}.png`);
  });

  it("generates a separate edited filename", () => {
    expect(
      createImageDownloadName({
        imageId: editedId,
        kind: "edited",
        mimeType: "image/png",
      }),
    ).toBe(`milicsi-edited-${editedId}.png`);
  });

  it("uses the correct JPEG extension", () => {
    expect(
      createImageDownloadName({
        imageId: originalId,
        kind: "original",
        mimeType: "image/jpeg",
      }),
    ).toBe(`milicsi-original-${originalId}.jpg`);
  });

  it("uses the correct WebP extension", () => {
    expect(
      createImageDownloadName({
        imageId: editedId,
        kind: "edited",
        mimeType: "image/webp",
      }),
    ).toBe(`milicsi-edited-${editedId}.webp`);
  });

  it("creates distinct filenames for distinct IDs", () => {
    const original = createImageDownloadName({
      imageId: originalId,
      kind: "original",
      mimeType: "image/png",
    });

    const edited = createImageDownloadName({
      imageId: editedId,
      kind: "edited",
      mimeType: "image/png",
    });

    expect(original).not.toBe(edited);
  });

  it("rejects unsupported image types", () => {
    expect(isSupportedImageType("image/svg+xml")).toBe(false);
    expect(isSupportedImageType("text/html")).toBe(false);
    expect(isSupportedImageType("image/png")).toBe(true);
  });
});
