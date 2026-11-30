import { expect, test } from "@playwright/test";

test.describe("Milicsi AI Image Editor", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("redirects unauthenticated users", async ({ page }) => {
    await page.goto("/images/edit");

    await expect(page).toHaveURL(/sign-in/);
  });
});

test.describe("Authenticated editor", () => {
  // Configure an authenticated storageState for these tests.
  test.use({
    storageState: "playwright/.auth/test-user.json",
  });

  test("renders editor workspace", async ({ page }) => {
    await page.goto("/images/edit");

    await expect(
      page.getByRole("heading", {
        name: "AI Image Editor",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "2. Describe your changes",
      }),
    ).toBeVisible();
  });

  test("Clear Editor does not delete saved images", async ({ page }) => {
    await page.goto("/images/edit");

    const gallery = page.getByRole("button", {
      name: /^Select image:/,
    });

    await expect(gallery.first()).toBeVisible();

    const galleryBefore = await gallery.count();

    await page
      .getByRole("button", {
        name: "Clear Editor",
      })
      .click();

    await expect(gallery).toHaveCount(galleryBefore);

    await expect(
      page.getByRole("textbox", {
        name: "2. Describe your changes",
      }),
    ).toHaveValue("");
  });

  test("allows image comparison by keyboard", async ({ page }) => {
    await page.goto("/images/edit");

    // This test requires a seeded completed edit.
    const viewComparison = page
      .getByRole("button", {
        name: "View Comparison",
      })
      .first();

    await expect(viewComparison).toBeVisible();

    await viewComparison.click();

    const comparison = page.getByRole("slider", {
      name: "Reveal edited image",
    });

    await expect(comparison).toBeVisible();

    await expect(comparison).toHaveValue("50");

    await comparison.focus();
    await page.keyboard.press("ArrowRight");

    await expect(comparison).toHaveValue("51");
  });
});
