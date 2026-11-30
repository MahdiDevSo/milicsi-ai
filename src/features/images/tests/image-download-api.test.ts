import { beforeEach, describe, expect, it, vi } from "vitest";

import { get } from "@vercel/blob";
import { auth } from "@/lib/auth";

import { getImage } from "../server/repository";
import { getImageKind } from "../server/image-download";

import { GET } from "@/app/api/images/[id]/route";

// Prevent real Blob storage requests.
vi.mock("@vercel/blob", () => ({
  get: vi.fn(),
}));

// Mock the authentication session.
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

// Prevent real database queries.
vi.mock("../server/repository", () => ({
  getImage: vi.fn(),
}));

// Isolate the DELETE handler dependencies.
vi.mock("../server/delete-image", () => ({
  deleteOwnedImage: vi.fn(),
}));

// Mock image download helpers.
vi.mock("../server/image-download", () => ({
  getImageKind: vi.fn(),

  isSupportedImageType: (value: string) =>
    ["image/png", "image/jpeg", "image/webp"].includes(value),

  createImageDownloadName: ({
    imageId,
    kind,
  }: {
    imageId: string;
    kind: string;
  }) => `milicsi-${kind}-${imageId}.png`,
}));

const imageId = "11111111-1111-4111-8111-111111111111";

const userId = "test-user";

function request(download = false) {
  const suffix = download ? "?download=1" : "";

  return new Request(`http://localhost:3000/api/images/${imageId}${suffix}`);
}

function context() {
  return {
    params: Promise.resolve({ id: imageId }),
  };
}

describe("Private image downloads", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: userId },
    } as Awaited<ReturnType<typeof auth.api.getSession>>);

    vi.mocked(getImage).mockResolvedValue({
      id: imageId,
      userId,
      pathname: `images/uploads/${imageId}.png`,
      mimeType: "image/png",
    } as NonNullable<Awaited<ReturnType<typeof getImage>>>);

    vi.mocked(getImageKind).mockResolvedValue("original");

    vi.mocked(get).mockResolvedValue({
      statusCode: 200,
      stream: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array([137, 80, 78, 71]));
          controller.close();
        },
      }),
      blob: {
        contentType: "image/png",
      },
    } as NonNullable<Awaited<ReturnType<typeof get>>>);
  });

  it("rejects unauthenticated downloads", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null);

    const response = await GET(request(true), context());

    expect(response.status).toBe(401);
    expect(getImage).not.toHaveBeenCalled();
    expect(get).not.toHaveBeenCalled();
  });

  it("rejects images not owned by the user", async () => {
    vi.mocked(getImage).mockResolvedValue(
      null as unknown as Awaited<ReturnType<typeof getImage>>,
    );

    const response = await GET(request(true), context());

    expect(response.status).toBe(404);
    expect(get).not.toHaveBeenCalled();
  });

  it("downloads with attachment headers", async () => {
    const response = await GET(request(true), context());

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");

    expect(response.headers.get("content-disposition")).toBe(
      `attachment; filename="milicsi-original-${imageId}.png"`,
    );

    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("preserves inline image previews", async () => {
    const response = await GET(request(), context());

    expect(response.status).toBe(200);

    expect(response.headers.get("content-disposition")).toContain("inline;");
  });

  it("uses an edited filename for edited outputs", async () => {
    vi.mocked(getImageKind).mockResolvedValue("edited");

    const response = await GET(request(true), context());

    expect(response.headers.get("content-disposition")).toContain(
      `milicsi-edited-${imageId}.png`,
    );
  });
});
