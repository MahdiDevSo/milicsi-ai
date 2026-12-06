import { expect, test } from "@playwright/test";

const AUTH_STATE = "playwright/.auth/user.json";

test.describe("Milicsi AI Chat Runtime", () => {
  test.use({
    storageState: AUTH_STATE,
  });

  test("chat loads without duplicate React keys", async ({ page }) => {
    const errors: string[] = [];

    page.on("console", (message) => {
      const text = message.text();

      if (/same key|unique key|encountered two children/i.test(text)) {
        errors.push(text);
      }
    });

    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    await page.goto("/chat");

    await expect(page).toHaveURL(/\/chat(?:[/?#]|$)/);

    await expect(page.getByRole("main").first()).toBeVisible();

    await expect(
      page
        .getByRole("navigation", {
          name: "Conversation history",
        })
        .first(),
    ).toBeVisible();

    await expect
      .poll(() => errors, {
        timeout: 3000,
      })
      .toEqual([]);
  });

  test("sidebar conversation links have unique destinations", async ({
    page,
  }) => {
    await page.goto("/chat");

    const links = page
      .getByRole("navigation", {
        name: "Conversation history",
      })
      .first()
      .locator('a[href^="/chat/"]');

    const hrefs = await links.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("href")),
    );

    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  test("chat remains usable after refresh", async ({ page }) => {
    await page.goto("/chat");

    await page.reload();

    await expect(page).toHaveURL(/\/chat(?:[/?#]|$)/);

    await expect(
      page.getByRole("textbox", {
        name: "Chat message",
      }),
    ).toBeVisible();
  });
});
