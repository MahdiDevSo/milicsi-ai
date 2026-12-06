import { afterEach, describe, expect, it, vi } from "vitest";

import {
  requestImageEdit,
  uploadEditorImage,
} from "../services/image-editor.client";

const sourceId = "11111111-1111-4111-8111-111111111111";
const outputId = "22222222-2222-4222-8222-222222222222";
const editId = "33333333-3333-4333-8333-333333333333";
const requestKey = "44444444-4444-4444-8444-444444444444";

describe("Image Editor client service", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uploads a file as raw binary with measured progress", async () => {
    // Use actual PNG bytes instead of plain text.
    const pngBytes = Uint8Array.from(
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=",
        "base64",
      ),
    );

    const file = new File([pngBytes], "photo.png", {
      type: "image/png",
    });

    const onProgress = vi.fn();

    const uploadEvents = new EventTarget();
    const requestEvents = new EventTarget();

    const xhr = {
      open: vi.fn(),
      setRequestHeader: vi.fn(),
      responseType: "",
      timeout: 0,
      status: 201,

      responseText: JSON.stringify({
        id: sourceId,
        prompt: "Uploaded image",
        url: `/api/images/${sourceId}`,
      }),

      upload: uploadEvents,

      addEventListener: requestEvents.addEventListener.bind(requestEvents),

      send: vi.fn(() => {
        uploadEvents.dispatchEvent(
          new ProgressEvent("progress", {
            lengthComputable: true,
            loaded: 50,
            total: 100,
          }),
        );

        uploadEvents.dispatchEvent(
          new ProgressEvent("progress", {
            lengthComputable: true,
            loaded: 100,
            total: 100,
          }),
        );

        requestEvents.dispatchEvent(new Event("load"));
      }),
    };

    vi.stubGlobal(
      "XMLHttpRequest",
      class {
        constructor() {
          return xhr;
        }
      },
    );

    const result = await uploadEditorImage(file, onProgress);

    expect(result.id).toBe(sourceId);

    expect(xhr.open).toHaveBeenCalledWith("POST", "/api/images/upload");

    expect(xhr.setRequestHeader).toHaveBeenCalledWith(
      "Content-Type",
      "image/png",
    );

    expect(xhr.timeout).toBe(60_000);

    expect(xhr.send).toHaveBeenCalledOnce();
    expect(xhr.send).toHaveBeenCalledWith(file);

    expect(onProgress).toHaveBeenNthCalledWith(1, 50);
    expect(onProgress).toHaveBeenNthCalledWith(2, 100);
  });

  it("sends the correct source ID and prompt", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          editId,
          sourceImageId: sourceId,
          image: {
            id: outputId,
            url: `/api/images/${outputId}`,
          },
          status: "COMPLETED",
        }),
        { status: 201 },
      ),
    );

    vi.stubGlobal("fetch", fetchMock);

    const result = await requestImageEdit({
      sourceImageId: sourceId,
      prompt: "Change the background",
      requestKey,
    });

    expect(result.status).toBe("COMPLETED");

    if (result.status !== "COMPLETED") {
      throw new Error("Expected a completed image edit.");
    }

    expect(result.image.id).toBe(outputId);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toBe("/api/images/edit");
    expect(options.method).toBe("POST");

    expect(JSON.parse(options.body)).toEqual({
      sourceImageId: sourceId,
      prompt: "Change the background",
      requestKey,
    });
  });

  it("rejects an unsuccessful API response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
    );

    await expect(
      requestImageEdit({
        sourceImageId: sourceId,
        prompt: "Change the background",
        requestKey,
      }),
    ).rejects.toThrow("Unable to submit image edit (HTTP 500).");
  });

  it("rejects malformed editing responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            editId,
            image: {
              id: outputId,
              url: "/wrong/path",
            },
          }),
          { status: 201 },
        ),
      ),
    );

    await expect(
      requestImageEdit({
        sourceImageId: sourceId,
        prompt: "Change the background",
        requestKey,
      }),
    ).rejects.toThrow();
  });
});
