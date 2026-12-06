import { expect, test } from "@playwright/test";

const EDITOR_ROUTE = "/images/edit";
const AUTH_STATE = "playwright/.auth/user.json";

test.describe("Milicsi AI Image Editor", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("redirects unauthenticated users", async ({ page }) => {
    await page.goto(EDITOR_ROUTE);

    await expect(page).toHaveURL(/\/sign-in(?:[/?#]|$)/);
  });
});

test.describe("Authenticated editor", () => {
  test.use({
    storageState: AUTH_STATE,
  });

  test("renders editor workspace", async ({ page }) => {
    await page.goto(EDITOR_ROUTE);

    await expect(page).toHaveURL(/\/images\/edit(?:[/?#]|$)/);

    await expect(
      page.getByRole("textbox", {
        name: /describe your changes/i,
      }),
    ).toBeVisible();
  });

  test("Clear Editor does not delete saved images", async ({ page }) => {
    await page.goto(EDITOR_ROUTE);

    await expect(page).toHaveURL(/\/images\/edit(?:[/?#]|$)/);

    const gallery = page.getByRole("button", {
      name: /^Select image:/,
    });

    // Existing saved images are required.
    const galleryCount = await gallery.count();

    test.skip(galleryCount === 0, "Requires a test account with saved images.");

    await expect(gallery.first()).toBeVisible();

    await page
      .getByRole("button", {
        name: "Clear Editor",
      })
      .click();

    await expect(gallery).toHaveCount(galleryCount);

    await expect(
      page.getByRole("textbox", {
        name: /describe your changes/i,
      }),
    ).toHaveValue("");
  });

  test("allows image comparison by keyboard", async ({ page }) => {
    await page.goto(EDITOR_ROUTE);

    await expect(page).toHaveURL(/\/images\/edit(?:[/?#]|$)/);

    // A completed image edit is required.
    const viewComparison = page
      .getByRole("button", {
        name: "View Comparison",
      })
      .first();

    test.skip(
      (await viewComparison.count()) === 0,
      "Requires a seeded completed image edit.",
    );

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
