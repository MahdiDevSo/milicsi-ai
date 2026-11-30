// @vitest-environment node

import { describe, expect, it, vi } from "vitest";

import { readUpload } from "../server/read-upload";

import { MAX_IMAGE_BYTES } from "../server/validate-image";

vi.mock("server-only", () => ({}));

function makeRequest(bytes: Uint8Array) {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });

  return new Request("http://localhost:3000/api/images/upload", {
    method: "POST",
    body,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
}

describe("readUpload", () => {
  it("reads a valid binary request", async () => {
    const bytes = new Uint8Array([1, 2, 3]);

    const result = await readUpload(makeRequest(bytes));

    expect([...result]).toEqual([1, 2, 3]);
  });

  it("rejects an oversized stream", async () => {
    const bytes = new Uint8Array(MAX_IMAGE_BYTES + 1);

    await expect(readUpload(makeRequest(bytes))).rejects.toThrow(
      "Upload too large.",
    );
  });

  it("rejects an empty image", async () => {
    await expect(readUpload(makeRequest(new Uint8Array()))).rejects.toThrow(
      "Empty image.",
    );
  });
});
