import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import sharp from "sharp";

const PROFILE_PAGE = "/settings/profile";
const PHOTO_API = "/api/settings/profile/photo";
const IMAGE_API = `${PHOTO_API}/image`;

const STORAGE_STATE = "playwright/.auth/profile-photo-user.json";

interface PhotoResponse {
  success?: boolean;
  image?: string | null;
  error?: string;
}

async function createTestImage(color: string): Promise<Buffer> {
  return sharp({
    create: {
      width: 128,
      height: 128,
      channels: 3,
      background: color,
    },
  })
    .png()
    .toBuffer();
}

function checksum(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

test.describe("Milicsi AI Profile Photo Lifecycle", () => {
  test.use({
    storageState: STORAGE_STATE,
  });

  // Prevent accidental modifications to user data.
  test.skip(
    process.env.RUN_PROFILE_PHOTO_LIFECYCLE !== "1",
    "Lifecycle tests require explicit opt-in.",
  );

  test("upload, change, remove and persist profile photo", async ({ page }) => {
    await page.goto(PROFILE_PAGE);

    const origin = new URL(page.url()).origin;

    const requestHeaders = {
      Origin: origin,
    };

    const profile = page.getByRole("region", {
      name: "Profile information",
    });

    const avatar = profile.getByRole("img", {
      name: /profile picture/i,
    });

    let uploadedPhoto = false;

    // Verify the dedicated test account has no avatar.
    const initialImageResponse = await page.request.get(IMAGE_API);

    expect(
      initialImageResponse.status(),
      "Use a dedicated test account without a profile photo.",
    ).toBe(404);

    async function expectLoadedAvatar() {
      await page.goto(PROFILE_PAGE);

      const image = avatar.locator("img");

      await expect(image).toBeVisible();

      await expect
        .poll(async () =>
          image.evaluate((element: HTMLImageElement) =>
            element.complete ? element.naturalWidth : 0,
          ),
        )
        .toBeGreaterThan(0);
    }

    async function getPrivateImage(): Promise<Buffer> {
      const response = await page.request.get(IMAGE_API);

      expect(response.status()).toBe(200);

      expect(response.headers()["content-type"]).toContain("image/webp");

      return response.body();
    }

    try {
      // Step 1. Upload the first image.
      const firstFile = await createTestImage("#1E2E3E");

      const uploadResponse = await page.request.post(PHOTO_API, {
        headers: requestHeaders,
        multipart: {
          file: {
            name: "avatar-first.png",
            mimeType: "image/png",
            buffer: firstFile,
          },
        },
      });

      expect(uploadResponse.status()).toBe(200);

      const firstResult = (await uploadResponse.json()) as PhotoResponse;

      expect(firstResult.success).toBe(true);
      expect(firstResult.image).toBeTruthy();

      uploadedPhoto = true;

      const firstUrl = firstResult.image;

      await expectLoadedAvatar();

      const firstImage = await getPrivateImage();
      const firstHash = checksum(firstImage);

      expect(firstImage.length).toBeGreaterThan(0);

      // Step 2. Replace the first image.
      const secondFile = await createTestImage("#7BD456");

      const replaceResponse = await page.request.post(PHOTO_API, {
        headers: requestHeaders,
        multipart: {
          file: {
            name: "avatar-second.png",
            mimeType: "image/png",
            buffer: secondFile,
          },
        },
      });

      expect(replaceResponse.status()).toBe(200);

      const secondResult = (await replaceResponse.json()) as PhotoResponse;

      expect(secondResult.success).toBe(true);
      expect(secondResult.image).toBeTruthy();
      expect(secondResult.image).not.toBe(firstUrl);

      await expectLoadedAvatar();

      const secondImage = await getPrivateImage();
      const secondHash = checksum(secondImage);

      expect(secondHash).not.toBe(firstHash);

      // Step 3. Remove the current photo.
      const removeResponse = await page.request.delete(PHOTO_API, {
        headers: requestHeaders,
      });

      expect(removeResponse.status()).toBe(200);

      const removeResult = (await removeResponse.json()) as PhotoResponse;

      expect(removeResult.success).toBe(true);
      expect(removeResult.image).toBeNull();

      uploadedPhoto = false;

      // Removed photos must no longer be available.
      const removedImageResponse = await page.request.get(IMAGE_API);

      expect(removedImageResponse.status()).toBe(404);

      // Step 4. Check initials fallback.
      await page.goto(PROFILE_PAGE);

      await expect(avatar).toBeVisible();
      await expect(avatar.locator("img")).toHaveCount(0);

      // Step 5. Verify removal persists after refresh.
      await page.reload();

      await expect(avatar).toBeVisible();
      await expect(avatar.locator("img")).toHaveCount(0);
    } finally {
      // Best-effort cleanup if an assertion fails.
      if (uploadedPhoto) {
        const cleanup = await page.request.delete(PHOTO_API, {
          headers: requestHeaders,
        });

        if (!cleanup.ok()) {
          console.error("Profile photo test cleanup failed:", cleanup.status());
        }
      }
    }
  });
});
