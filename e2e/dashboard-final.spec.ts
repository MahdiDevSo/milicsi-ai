import { expect, test } from "@playwright/test";

const AUTH_STATE = "playwright/.auth/user.json";

const ROUTES = {
  dashboard: "/dashboard",
  chat: "/chat",
  images: "/images",
  imageEditor: "/images/edit",
  settings: "/settings",
  profile: "/settings/profile",
} as const;

test.describe("Milicsi AI Dashboard Guest Security", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("redirects unauthenticated users", async ({ page }) => {
    await page.goto(ROUTES.dashboard);

    await expect(page).toHaveURL(/\/sign-in(?:[/?#]|$)/);
  });
});

test.describe("Milicsi AI Final Dashboard", () => {
  test.use({
    storageState: AUTH_STATE,
  });

  test("renders the dashboard", async ({ page }) => {
    const response = await page.goto(ROUTES.dashboard);

    expect(response?.status()).toBe(200);

    await expect(page).toHaveURL(/\/dashboard(?:[/?#]|$)/);

    await expect(page.getByRole("main").first()).toBeVisible();
  });

  test("preserves the session after refresh", async ({ page }) => {
    await page.goto(ROUTES.dashboard);

    await page.reload();

    await expect(page).toHaveURL(/\/dashboard(?:[/?#]|$)/);

    await expect(page.getByRole("main").first()).toBeVisible();
  });

  test("renders dashboard content", async ({ page }) => {
    await page.goto(ROUTES.dashboard);

    const main = page.getByRole("main").first();

    await expect(main).toBeVisible();

    await expect(main).not.toBeEmpty();
  });

  for (const route of [
    ROUTES.chat,
    ROUTES.images,
    ROUTES.imageEditor,
    ROUTES.settings,
    ROUTES.profile,
  ]) {
    test(`authenticated user can access ${route}`, async ({ page }) => {
      const response = await page.goto(route);

      expect(response?.status()).toBe(200);

      await expect(page).toHaveURL(
        new RegExp(`${route.replace(/\//g, "\\/")}(?:[/?#]|$)`),
      );
    });
  }

  for (const width of [375, 768, 1024, 1440]) {
    test(`dashboard has no horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width,
        height: 812,
      });

      await page.goto(ROUTES.dashboard);

      await expect(page).toHaveURL(/\/dashboard(?:[/?#]|$)/);

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));

      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    });
  }
});
