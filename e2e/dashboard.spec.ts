import { expect, test } from "@playwright/test";

test.describe("Milicsi AI Dashboard Security", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("redirects unauthenticated users", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/sign-in(?:[/?#]|$)/);
  });
});

test.describe("Milicsi AI Authenticated Dashboard", () => {
  test.skip(
    !process.env.E2E_USER_EMAIL || !process.env.E2E_USER_PASSWORD,
    "Dedicated E2E test account required.",
  );

  test.beforeEach(async ({ page }) => {
    await page.goto("/sign-in");

    await page.getByLabel("Email address").fill(process.env.E2E_USER_EMAIL!);

    await page.getByLabel("Password").fill(process.env.E2E_USER_PASSWORD!);

    await page
      .getByRole("button", {
        name: "Sign in",
        exact: true,
      })
      .click();

    await expect(page).toHaveURL(/\/chat(?:[/?#]|$)/);
  });

  test("renders the dashboard", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Welcome back/,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("region", {
        name: "Workspace statistics",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Recent Activity",
      }),
    ).toBeVisible();
  });

  test("provides navigation to core features", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(
      page.getByRole("link", {
        name: "AI Chat",
      }),
    ).toHaveAttribute("href", "/chat");

    await expect(
      page.getByRole("link", {
        name: "Image Generation",
      }),
    ).toHaveAttribute("href", "/images");

    await expect(
      page.getByRole("link", {
        name: "Image Editing",
      }),
    ).toHaveAttribute("href", "/images/edit");
  });

  for (const width of [375, 768, 1440]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({
        width,
        height: 900,
      });

      await page.goto("/dashboard");

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));

      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    });
  }
});
