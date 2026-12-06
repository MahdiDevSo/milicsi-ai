import { expect, test } from "@playwright/test";

const PHOTO_API = "/api/settings/profile/photo";
const IMAGE_API = `${PHOTO_API}/image`;

test.describe("Milicsi AI Profile Photo Abuse Protection", () => {
  test.use({
    storageState: "playwright/.auth/profile-photo-user.json",
  });

  async function expectNoPrivatePhoto(
    request: import("@playwright/test").APIRequestContext,
  ) {
    const response = await request.get(IMAGE_API);
    expect(response.status()).toBe(404);
  }

  test.beforeEach(async ({ request }) => {
    // Dedicated account must not have an existing
    // private profile photo.
    await expectNoPrivatePhoto(request);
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

    await expectNoPrivatePhoto(page.request);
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

    await expectNoPrivatePhoto(page.request);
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

    await expectNoPrivatePhoto(page.request);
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

    await expectNoPrivatePhoto(page.request);
  });
});
