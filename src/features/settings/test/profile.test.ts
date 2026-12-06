import { describe, expect, it } from "vitest";

import { profileSchema } from "../schemas/profile.schema";

describe("Milicsi AI Profile Validation", () => {
  it("accepts a valid full name", () => {
    const result = profileSchema.safeParse({
      name: "Mahdi Ahmed",
    });

    expect(result.success).toBe(true);
  });

  it("trims unnecessary whitespace", () => {
    const result = profileSchema.parse({
      name: "  Mahdi Ahmed  ",
    });

    expect(result.name).toBe("Mahdi Ahmed");
  });

  it("rejects an empty name", () => {
    const result = profileSchema.safeParse({
      name: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects names shorter than 2 characters", () => {
    const result = profileSchema.safeParse({
      name: "A",
    });

    expect(result.success).toBe(false);
  });

  it("rejects names longer than 100 characters", () => {
    const result = profileSchema.safeParse({
      name: "A".repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-string values", () => {
    const result = profileSchema.safeParse({
      name: 123,
    });

    expect(result.success).toBe(false);
  });
});
