import { expect, test } from "@playwright/test";

const guestState = {
  cookies: [],
  origins: [],
};

test.describe("Milicsi AI Settings Guest Security", () => {
  test.use({
    storageState: guestState,
  });

  for (const route of [
    "/settings",
    "/settings/profile",
    "/settings/appearance",
    "/settings/preferences",
    "/settings/security",
  ]) {
    test(`redirects guests from ${route}`, async ({ page }) => {
      await page.goto(route);

      await expect(page).toHaveURL(/\/sign-in(?:[/?#]|$)/);
    });
  }
});

test.describe("Milicsi AI Authenticated Settings", () => {
  test.skip(
    !process.env.E2E_USER_EMAIL || !process.env.E2E_USER_PASSWORD,
    "Dedicated E2E test account is required.",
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

  test("opens settings dashboard", async ({ page }) => {
    await page.goto("/settings");

    await expect(
      page.getByRole("heading", {
        name: "Account Overview",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("navigation", {
        name: "Settings navigation",
      }),
    ).toBeVisible();
  });

  test("opens profile settings", async ({ page }) => {
    await page.goto("/settings/profile");

    await expect(
      page.getByRole("heading", {
        name: "Profile",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "Full name",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", {
        name: "Email address",
      }),
    ).toHaveAttribute("readonly");
  });

  test("opens appearance settings", async ({ page }) => {
    await page.goto("/settings/appearance");

    await expect(
      page.getByRole("heading", {
        name: "Appearance",
      }),
    ).toBeVisible();

    for (const theme of ["Light", "Dark", "System"]) {
      await expect(
        page.getByRole("radio", {
          name: new RegExp(`^${theme}`),
        }),
      ).toBeVisible();
    }
  });

  test("opens AI preferences", async ({ page }) => {
    await page.goto("/settings/preferences");

    await expect(page.getByLabel("Default AI instructions")).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Save Preferences",
      }),
    ).toBeVisible();
  });

  test("opens security settings", async ({ page }) => {
    await page.goto("/settings/security");

    await expect(
      page.getByRole("heading", {
        name: "Account Security",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Connected Accounts",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Active Sessions",
      }),
    ).toBeVisible();
  });

  test("supports mobile settings navigation", async ({ page }) => {
    await page.setViewportSize({
      width: 375,
      height: 812,
    });

    await page.goto("/settings");

    await expect(
      page.getByRole("navigation", {
        name: "Settings navigation",
      }),
    ).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));

    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
});
