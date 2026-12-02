import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { PasswordForm } from "../components/password-form";

const mocks = vi.hoisted(() => ({
  changePassword: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    changePassword: mocks.changePassword,
  },
}));

describe("Milicsi AI Password Form", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.changePassword.mockResolvedValue({
      data: {},
      error: null,
    });
  });

  function fillPasswords(current: string, next: string, confirm: string) {
    fireEvent.change(screen.getByLabelText("Current password"), {
      target: { value: current },
    });

    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: next },
    });

    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: confirm },
    });
  }

  it("renders password fields", () => {
    render(<PasswordForm />);

    expect(screen.getByLabelText("Current password")).toBeInTheDocument();

    expect(screen.getByLabelText("New password")).toBeInTheDocument();

    expect(screen.getByLabelText("Confirm new password")).toBeInTheDocument();
  });

  it("rejects mismatched passwords", async () => {
    render(<PasswordForm />);

    fillPasswords(
      "OldPassword123!",
      "NewPassword123!",
      "DifferentPassword123!",
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords do not match.",
    );

    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it("requests revocation of other sessions", async () => {
    render(<PasswordForm />);

    fillPasswords("OldPassword123!", "NewPassword123!", "NewPassword123!");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    await waitFor(() => {
      expect(mocks.changePassword).toHaveBeenCalledWith({
        currentPassword: "OldPassword123!",
        newPassword: "NewPassword123!",
        revokeOtherSessions: true,
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Password updated.",
    );
  });

  it("displays a safe error when password change fails", async () => {
    mocks.changePassword.mockResolvedValue({
      data: null,
      error: {
        message: "Invalid credentials",
      },
    });

    render(<PasswordForm />);

    fillPasswords("WrongPassword123!", "NewPassword123!", "NewPassword123!");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Update Password",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to change password.",
    );
  });
});
