import { expect, test } from "@playwright/test";

test.describe("Milicsi AI Settings Persistence", () => {
  test.describe.configure({ mode: "serial" });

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

  test("saves and restores AI instructions", async ({ page }) => {
    await page.goto("/settings/preferences");

    const field = page.getByLabel("Default AI instructions");

    const original = await field.inputValue();

    const updated =
      "Explain programming concepts using simple English and short examples.";

    try {
      await field.fill(updated);

      await page
        .getByRole("button", {
          name: "Save Preferences",
        })
        .click();

      await expect(page.getByRole("status")).toContainText(
        "AI preferences saved successfully.",
      );

      await page.reload();

      await expect(field).toHaveValue(updated);
    } finally {
      await page.goto("/settings/preferences");

      await page.getByLabel("Default AI instructions").fill(original);

      const save = page.getByRole("button", {
        name: "Save Preferences",
      });

      if (await save.isEnabled()) {
        await save.click();

        await expect(page.getByRole("status")).toContainText(
          "AI preferences saved successfully.",
        );
      }
    }
  });

  test("saves and restores appearance", async ({ page }) => {
    await page.goto("/settings/appearance");

    const original = await page
      .getByRole("radio", { checked: true })
      .inputValue();

    const updated = original === "dark" ? "light" : "dark";

    try {
      await page
        .getByRole("radio", {
          name: new RegExp(`^${updated}`, "i"),
        })
        .check();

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
        page.getByRole("radio", {
          name: new RegExp(`^${updated}`, "i"),
        }),
      ).toBeChecked();
    } finally {
      await page.goto("/settings/appearance");

      await page.locator(`input[name="theme"][value="${original}"]`).check();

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
