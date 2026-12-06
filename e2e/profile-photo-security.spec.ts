import { expect, test } from "@playwright/test";

const IMAGE_ENDPOINT = "/api/settings/profile/photo/image";

test.describe("Milicsi AI Profile Photo Security", () => {
  test.use({
    storageState: "playwright/.auth/user.json",
  });

  test("authenticated user can retrieve their private avatar", async ({
    page,
  }) => {
    const response = await page.request.get(IMAGE_ENDPOINT);

    expect(response.status()).toBe(200);

    expect(response.headers()["content-type"]).toContain("image/webp");

    expect(response.headers()["cache-control"]).toContain("no-store");

    const image = await response.body();

    expect(image.length).toBeGreaterThan(0);
  });

  test("profile page displays the saved avatar", async ({ page }) => {
    await page.goto("/settings/profile");

    await expect(
      page.getByRole("heading", {
        name: "Profile",
        exact: true,
      }),
    ).toBeVisible();

    const avatar = page
      .getByRole("img", {
        name: /profile picture/i,
      })
      .last();

    await expect(avatar).toBeVisible();

    const image = avatar.locator("img");

    await expect(image).toBeVisible();

    await expect(image).toHaveJSProperty("complete", true);

    await expect
      .poll(async () =>
        image.evaluate((element: HTMLImageElement) => element.naturalWidth),
      )
      .toBeGreaterThan(0);
  });
});

test.describe("Milicsi AI Profile Photo Unauthorized Access", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("rejects anonymous private image access", async ({ page }) => {
    const response = await page.request.get(IMAGE_ENDPOINT);

    expect(response.status()).toBe(401);
  });

  test("redirects anonymous profile visitors", async ({ page }) => {
    await page.goto("/settings/profile");

    await expect(page).toHaveURL(/\/sign-in/);
  });
});
