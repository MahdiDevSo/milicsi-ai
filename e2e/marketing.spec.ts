import { expect, test } from "@playwright/test";

test.describe("Milicsi AI Landing Page", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("renders the homepage", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
      }),
    ).toHaveText(/Work with AI,\s*all in one place\./);

    await expect(
      page.getByRole("heading", {
        name: "Everything you need, in one workspace.",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "A closer look at the workspace",
      }),
    ).toBeVisible();
  });

  test("shows guest signup", async ({ page }) => {
    await page.goto("/");

    await expect(
      page
        .getByRole("link", {
          name: "Get Started",
        })
        .first(),
    ).toHaveAttribute("href", "/sign-up");
  });

  test("opens mobile navigation", async ({ page }) => {
    await page.setViewportSize({
      width: 375,
      height: 812,
    });

    await page.goto("/");

    await page
      .getByRole("button", {
        name: "Open menu",
      })
      .click();

    await expect(
      page.getByRole("navigation", {
        name: "Mobile navigation",
      }),
    ).toBeVisible();
  });

  test("renders the product showcase", async ({ page }) => {
    await page.goto("/");

    const showcase = page.locator("#showcase");

    await expect(showcase).toBeVisible();

    await expect(
      showcase.getByRole("heading", {
        name: "A closer look at the workspace",
      }),
    ).toBeVisible();

    // Product previews are built with UI components,
    // not static image elements.
    await expect(showcase.locator("img")).toHaveCount(0);

    // Verify all three product destinations.
    for (const [name, href] of [
      ["Explore AI Chat", "/chat"],
      ["Explore Image Generation", "/images"],
      ["Explore Image Editing", "/images/edit"],
    ]) {
      await expect(
        showcase.getByRole("link", {
          name,
        }),
      ).toHaveAttribute("href", href);
    }
  });

  for (const width of [375, 768, 1440]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({
        width,
        height: 900,
      });

      await page.goto("/");

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));

      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    });
  }
});
