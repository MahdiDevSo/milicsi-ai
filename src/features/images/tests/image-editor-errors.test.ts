import { afterEach, describe, expect, it, vi } from "vitest";

import { requestImageEdit } from "../services/image-editor.client";

const input = {
  sourceImageId: "11111111-1111-4111-8111-111111111111",
  prompt: "Change the background",
  requestKey: "44444444-4444-4444-8444-444444444444",
};

describe("Image Editor API errors", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("provides a safe message for expired sessions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
    );

    await expect(requestImageEdit(input)).rejects.toThrow(
      "Unable to submit image edit (HTTP 401).",
    );
  });

  it("handles rate-limit responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
    );

    await expect(requestImageEdit(input)).rejects.toThrow(
      "Unable to submit image edit (HTTP 429).",
    );
  });

  it("hides internal provider error details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: "INTERNAL_SECRET_PROVIDER_DETAILS",
          }),
          { status: 500 },
        ),
      ),
    );

    try {
      await requestImageEdit(input);
      throw new Error("Expected the request to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(Error);

      if (error instanceof Error) {
        expect(error.message).toBe("Unable to submit image edit (HTTP 500).");

        expect(error.message).not.toContain("INTERNAL_SECRET_PROVIDER_DETAILS");
      }
    }
  });

  it("handles network failure without automatic retry", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValue(new TypeError("Failed to fetch"));

    vi.stubGlobal("fetch", fetchMock);

    await expect(requestImageEdit(input)).rejects.toThrow("Check edit history");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
