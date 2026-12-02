import { describe, expect, it } from "vitest";

import {
  aiInstructionsSchema,
  DEFAULT_USER_PREFERENCES,
  themeSchema,
  updatePreferencesSchema,
} from "../schemas/preferences.schema";

describe("Milicsi AI Preferences Validation", () => {
  it("accepts all supported themes", () => {
    for (const theme of ["light", "dark", "system"]) {
      expect(themeSchema.safeParse(theme).success).toBe(true);
    }
  });

  it("rejects unsupported themes", () => {
    expect(themeSchema.safeParse("automatic").success).toBe(false);
  });

  it("uses safe default preferences", () => {
    expect(DEFAULT_USER_PREFERENCES).toEqual({
      theme: "system",
      defaultInstructions: "",
    });
  });

  it("accepts valid appearance updates", () => {
    const result = updatePreferencesSchema.safeParse({
      type: "appearance",
      theme: "dark",
    });

    expect(result.success).toBe(true);
  });

  it("rejects unknown appearance fields", () => {
    const result = updatePreferencesSchema.safeParse({
      type: "appearance",
      theme: "dark",
      userId: "another-user",
    });

    expect(result.success).toBe(false);
  });

  it("accepts optional AI instructions", () => {
    expect(aiInstructionsSchema.safeParse("").success).toBe(true);

    expect(
      aiInstructionsSchema.safeParse("Explain in simple English.").success,
    ).toBe(true);
  });

  it("trims AI instructions", () => {
    const result = aiInstructionsSchema.parse("  Answer in Somali.  ");

    expect(result).toBe("Answer in Somali.");
  });

  it("rejects instructions longer than 2000 characters", () => {
    const result = aiInstructionsSchema.safeParse("A".repeat(2001));

    expect(result.success).toBe(false);
  });

  it("rejects unknown update types", () => {
    const result = updatePreferencesSchema.safeParse({
      type: "security",
      theme: "dark",
    });

    expect(result.success).toBe(false);
  });

  it("rejects user IDs in AI updates", () => {
    const result = updatePreferencesSchema.safeParse({
      type: "ai",
      defaultInstructions: "Explain clearly.",
      userId: "another-user",
    });

    expect(result.success).toBe(false);
  });
});
