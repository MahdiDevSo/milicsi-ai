import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProfileForm } from "../components/profile-form";

const mocks = vi.hoisted(() => ({
  updateUser: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    updateUser: mocks.updateUser,
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mocks.refresh,
  }),
}));

describe("Milicsi AI Profile Form", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.updateUser.mockResolvedValue({
      data: { name: "Updated User" },
      error: null,
    });
  });

  it("renders existing profile information", () => {
    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    expect(
      screen.getByRole("textbox", {
        name: "Full name",
      }),
    ).toHaveValue("Test User");

    expect(
      screen.getByRole("textbox", {
        name: "Email address",
      }),
    ).toHaveValue("test@example.com");
  });

  it("keeps email read-only", () => {
    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    expect(
      screen.getByRole("textbox", {
        name: "Email address",
      }),
    ).toHaveAttribute("readonly");
  });

  it("disables save when nothing changed", () => {
    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    expect(
      screen.getByRole("button", {
        name: "Save Changes",
      }),
    ).toBeDisabled();
  });

  it("saves an updated name", async () => {
    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Full name",
      }),
      {
        target: {
          value: "Updated User",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Save Changes",
      }),
    );

    await waitFor(() => {
      expect(mocks.updateUser).toHaveBeenCalledWith({
        name: "Updated User",
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your profile has been updated.",
    );

    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("rejects an invalid name", async () => {
    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Full name",
      }),
      {
        target: {
          value: "A",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Save Changes",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Name must contain at least 2 characters.",
    );

    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("handles authentication update failures", async () => {
    mocks.updateUser.mockResolvedValue({
      data: null,
      error: {
        message: "Request failed",
      },
    });

    render(<ProfileForm initialName="Test User" email="test@example.com" />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Full name",
      }),
      {
        target: {
          value: "Updated User",
        },
      },
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Save Changes",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to update your profile.",
    );
  });
});
