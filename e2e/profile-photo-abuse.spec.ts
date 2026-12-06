import { createHash } from "node:crypto";

import { expect, test, type APIRequestContext } from "@playwright/test";

const PHOTO_API = "/api/settings/profile/photo";
const IMAGE_API = `${PHOTO_API}/image`;

/**
 * Capture the current private profile photo.
 *
 * Supports users with or without an existing photo.
 * Never modifies or deletes stored images.
 */
async function getPhotoSnapshot(request: APIRequestContext) {
  const response = await request.get(IMAGE_API, {
    headers: {
      "Cache-Control": "no-cache",
    },
  });

  const status = response.status();

  expect([200, 404]).toContain(status);

  if (status === 404) {
    return {
      status,
      hash: null,
    };
  }

  const body = await response.body();

  return {
    status,
    hash: createHash("sha256").update(body).digest("hex"),
  };
}

/**
 * Verify that a rejected request did not change
 * the user's existing private profile photo.
 */
async function expectPhotoUnchanged(
  request: APIRequestContext,
  original: Awaited<ReturnType<typeof getPhotoSnapshot>>,
) {
  const current = await getPhotoSnapshot(request);

  expect(current).toEqual(original);
}

test.describe("Milicsi AI Profile Photo Abuse Protection", () => {
  test.use({
    storageState: "playwright/.auth/profile-photo-user.json",
  });

  let originalPhoto: Awaited<ReturnType<typeof getPhotoSnapshot>>;

  test.beforeEach(async ({ request }) => {
    originalPhoto = await getPhotoSnapshot(request);
  });

  test("rejects unsupported file types", async ({ page }) => {
    await page.goto("/settings/profile");

    const response = await page.request.post(PHOTO_API, {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      multipart: {
        file: {
          name: "malicious.svg",
          mimeType: "image/svg+xml",
          buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
        },
      },
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);

    await expectPhotoUnchanged(page.request, originalPhoto);
  });

  test("rejects corrupted image files", async ({ page }) => {
    await page.goto("/settings/profile");

    const response = await page.request.post(PHOTO_API, {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      multipart: {
        file: {
          name: "invalid.png",
          mimeType: "image/png",
          buffer: Buffer.from("not a real PNG"),
        },
      },
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);

    await expectPhotoUnchanged(page.request, originalPhoto);
  });

  test("rejects oversized images", async ({ page }) => {
    await page.goto("/settings/profile");

    const response = await page.request.post(PHOTO_API, {
      headers: {
        Origin: new URL(page.url()).origin,
      },
      multipart: {
        file: {
          name: "oversized.png",
          mimeType: "image/png",
          buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
        },
      },
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);

    await expectPhotoUnchanged(page.request, originalPhoto);
  });

  test("rejects cross-origin mutations", async ({ page }) => {
    await page.goto("/settings/profile");

    const response = await page.request.delete(PHOTO_API, {
      headers: {
        Origin: "https://untrusted.example",
      },
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);

    await expectPhotoUnchanged(page.request, originalPhoto);
  });
});
