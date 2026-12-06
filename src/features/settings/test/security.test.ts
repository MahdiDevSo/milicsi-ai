import { describe, expect, it } from "vitest";

import {
  changePasswordSchema,
  deleteConfirmationSchema,
} from "../schemas/security.schema";

describe("Milicsi AI Security Validation", () => {
  const validPassword = {
    currentPassword: "OldPassword123!",
    newPassword: "NewPassword456!",
    confirmPassword: "NewPassword456!",
  };

  it("accepts valid password changes", () => {
    expect(changePasswordSchema.safeParse(validPassword).success).toBe(true);
  });

  it("rejects empty current passwords", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validPassword,
        currentPassword: "",
      }).success,
    ).toBe(false);
  });

  it("rejects short new passwords", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validPassword,
        newPassword: "Short1",
        confirmPassword: "Short1",
      }).success,
    ).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validPassword,
        confirmPassword: "AnotherPassword123!",
      }).success,
    ).toBe(false);
  });

  it("rejects reusing the current password", () => {
    expect(
      changePasswordSchema.safeParse({
        ...validPassword,
        newPassword: "OldPassword123!",
        confirmPassword: "OldPassword123!",
      }).success,
    ).toBe(false);
  });

  it("rejects passwords longer than 128 characters", () => {
    const password = "A".repeat(129);

    expect(
      changePasswordSchema.safeParse({
        ...validPassword,
        newPassword: password,
        confirmPassword: password,
      }).success,
    ).toBe(false);
  });

  it("accepts exact account deletion confirmation", () => {
    expect(
      deleteConfirmationSchema.safeParse({
        confirmation: "DELETE MY ACCOUNT",
      }).success,
    ).toBe(true);
  });

  it("rejects incorrect deletion confirmation", () => {
    expect(
      deleteConfirmationSchema.safeParse({
        confirmation: "delete my account",
      }).success,
    ).toBe(false);
  });

  it("rejects incomplete deletion confirmation", () => {
    expect(
      deleteConfirmationSchema.safeParse({
        confirmation: "DELETE",
      }).success,
    ).toBe(false);
  });
});
