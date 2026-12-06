import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DashboardHeader } from "../components/dashboard-header";
import { DashboardStats } from "../components/dashboard-stats";
import { DashboardQuickActions } from "../components/dashboard-quick-actions";
import { DashboardRecentActivity } from "../components/dashboard-recent-activity";

describe("Milicsi AI Dashboard", () => {
  it("renders the authenticated user's name", () => {
    render(<DashboardHeader name="Test User" />);

    expect(
      screen.getByRole("heading", {
        name: "Welcome back, Test.",
      }),
    ).toBeInTheDocument();
  });

  it("renders real statistics without modification", () => {
    render(
      <DashboardStats
        stats={{
          conversations: 12,
          generatedImages: 5,
          imageEdits: 3,
        }}
      />,
    );

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("renders zero statistics for empty accounts", () => {
    render(
      <DashboardStats
        stats={{
          conversations: 0,
          generatedImages: 0,
          imageEdits: 0,
        }}
      />,
    );

    expect(screen.getAllByText("0")).toHaveLength(3);
  });

  it("renders correct quick-action routes", () => {
    render(<DashboardQuickActions />);

    for (const [name, href] of [
      ["AI Chat", "/chat"],
      ["Image Generation", "/images"],
      ["Image Editing", "/images/edit"],
      ["Settings", "/settings"],
    ]) {
      expect(
        screen.getByRole("link", {
          name: new RegExp(name),
        }),
      ).toHaveAttribute("href", href);
    }
  });

  it("shows an empty activity state", () => {
    render(<DashboardRecentActivity activity={[]} />);

    expect(screen.getByText("No activity yet")).toBeInTheDocument();
  });

  it("renders saved conversation activity", () => {
    render(
      <DashboardRecentActivity
        activity={[
          {
            id: "conversation-1",
            type: "chat",
            title: "Learning TypeScript",
            createdAt: "2026-12-01T10:00:00.000Z",
            href: "/chat/conversation-1",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("link", {
        name: /Learning TypeScript/,
      }),
    ).toHaveAttribute("href", "/chat/conversation-1");
  });

  it("does not render fictional billing features", () => {
    render(<DashboardQuickActions />);

    expect(screen.queryByText("Upgrade Plan")).not.toBeInTheDocument();

    expect(screen.queryByText("Monthly Credits")).not.toBeInTheDocument();
  });
});
