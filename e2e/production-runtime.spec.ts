import { expect, test, type Page } from "@playwright/test";

const AUTH_STATE = "playwright/.auth/user.json";

interface RuntimeErrors {
  pageErrors: string[];
  consoleErrors: string[];
  reactWarnings: string[];
  configurationWarnings: string[];
}

// Known server configuration warning.
// Tracked separately until the database SSL configuration is fixed.
function isKnownConfigurationWarning(message: string): boolean {
  return (
    message.includes("pg-connection-string") &&
    message.includes("sslmode=verify-full")
  );
}

function collectRuntimeErrors(page: Page): RuntimeErrors {
  const result: RuntimeErrors = {
    pageErrors: [],
    consoleErrors: [],
    reactWarnings: [],
    configurationWarnings: [],
  };

  page.on("pageerror", (error) => {
    result.pageErrors.push(error.message);
  });

  page.on("console", (message) => {
    const text = message.text();

    // Track known server configuration warnings separately.
    if (isKnownConfigurationWarning(text)) {
      result.configurationWarnings.push(text);
      return;
    }

    // Collect actual browser console errors.
    if (message.type() === "error") {
      result.consoleErrors.push(text);
    }

    // Detect React rendering and lifecycle warnings.
    if (
      /same key|unique key|hasn't mounted yet|hydration|render function/i.test(
        text,
      )
    ) {
      result.reactWarnings.push(text);
    }
  });

  return result;
}

async function verifyRuntime(
  page: Page,
  route: string,
  errors: RuntimeErrors,
): Promise<void> {
  const response = await page.goto(route);

  expect(response?.status()).toBe(200);

  await expect(page).toHaveURL(
    new RegExp(`${route.replace(/\//g, "\\/")}(?:[/?#]|$)`),
  );

  await expect(page.locator("body")).toBeVisible();

  await page.waitForLoadState("networkidle");

  expect(errors.pageErrors, "Uncaught JavaScript exceptions").toEqual([]);

  expect(errors.consoleErrors, "Browser console errors").toEqual([]);

  expect(
    errors.reactWarnings,
    "React lifecycle and rendering warnings",
  ).toEqual([]);
}

test.describe("Milicsi AI Public Runtime", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("homepage has no browser runtime errors", async ({ page }) => {
    const errors = collectRuntimeErrors(page);

    await verifyRuntime(page, "/", errors);
  });
});

test.describe("Milicsi AI Protected Runtime", () => {
  test.use({
    storageState: AUTH_STATE,
  });

  for (const route of [
    "/dashboard",
    "/chat",
    "/images",
    "/images/edit",
    "/settings/profile",
  ]) {
    test(`${route} has no browser runtime errors`, async ({ page }) => {
      const errors = collectRuntimeErrors(page);

      await verifyRuntime(page, route, errors);
    });
  }
});
