import { expect, test, type Page } from "@playwright/test";

const AUTH_STATE = "playwright/.auth/user.json";

test.describe("Milicsi AI Settings Persistence", () => {
  test.describe.configure({ mode: "serial" });

  test.use({
    storageState: AUTH_STATE,
  });

  async function updateInstructions(page: Page, value: string) {
    const field = page.getByLabel("Default AI instructions");

    await expect(field).toBeVisible();
    await expect(field).toBeEnabled();

    // Use the application's original reset functionality.
    if ((await field.inputValue()) !== "") {
      await page
        .getByRole("button", {
          name: "Clear Instructions",
        })
        .click();

      await expect(field).toHaveValue("");
    }

    if (value !== "") {
      await field.fill(value);
      await expect(field).toHaveValue(value);
    }
  }

  async function saveInstructions(page: Page, value: string) {
    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/settings/preferences" &&
        response.request().method() === "PATCH",
    );

    await page
      .getByRole("button", {
        name: "Save Preferences",
      })
      .click();

    const response = await responsePromise;

    expect(
      response.ok(),
      `AI preferences save failed: HTTP ${response.status()}`,
    ).toBe(true);

    expect(response.request().postDataJSON()).toEqual({
      type: "ai",
      defaultInstructions: value,
    });

    await expect(page.getByRole("status")).toContainText(
      "AI preferences saved successfully.",
    );
  }

  test("saves and restores AI instructions", async ({ page }) => {
    await page.goto("/settings/preferences");

    const field = page.getByLabel("Default AI instructions");

    await expect(field).toBeVisible();

    const original = await field.inputValue();

    const updated =
      original === "Explain programming concepts using simple English."
        ? "Explain programming concepts using short examples."
        : "Explain programming concepts using simple English.";

    try {
      await updateInstructions(page, updated);

      await saveInstructions(page, updated);

      await page.reload();

      await expect(page.getByLabel("Default AI instructions")).toHaveValue(
        updated,
      );
    } finally {
      // Restore the original saved instructions.
      await page.goto("/settings/preferences");

      const restoreField = page.getByLabel("Default AI instructions");

      await expect(restoreField).toBeVisible();

      if ((await restoreField.inputValue()) !== original) {
        await updateInstructions(page, original);

        await saveInstructions(page, original);

        await page.reload();

        await expect(page.getByLabel("Default AI instructions")).toHaveValue(
          original,
        );
      }
    }
  });

  test("saves and restores appearance", async ({ page }) => {
    await page.goto("/settings/appearance");

    const themes = ["light", "dark", "system"] as const;

    let original: (typeof themes)[number] | undefined;

    for (const theme of themes) {
      const radio = page.locator(`input[name="theme"][value="${theme}"]`);

      if (await radio.isChecked()) {
        original = theme;
        break;
      }
    }

    expect(original, "An appearance theme must be selected.").toBeDefined();

    const originalTheme = original!;
    const updated = originalTheme === "dark" ? "light" : "dark";

    async function selectTheme(theme: string) {
      const radio = page.locator(`input[name="theme"][value="${theme}"]`);

      const label = page.locator("label").filter({
        has: radio,
      });

      await label.click();

      await expect(radio).toBeChecked();
    }

    try {
      await selectTheme(updated);

      await page
        .getByRole("button", {
          name: "Save Appearance",
        })
        .click();

      await expect(page.getByRole("status")).toContainText(
        "Appearance updated successfully.",
      );

      await page.reload();

      await expect(
        page.locator(`input[name="theme"][value="${updated}"]`),
      ).toBeChecked();
    } finally {
      await page.goto("/settings/appearance");

      const originalRadio = page.locator(
        `input[name="theme"][value="${originalTheme}"]`,
      );

      if (!(await originalRadio.isChecked())) {
        await selectTheme(originalTheme);
      }

      const save = page.getByRole("button", {
        name: "Save Appearance",
      });

      if (await save.isEnabled()) {
        await save.click();

        await expect(page.getByRole("status")).toContainText(
          "Appearance updated successfully.",
        );
      }
    }
  });
});
