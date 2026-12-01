import { fireEvent, render, screen } from "@testing-library/react";

import { describe, expect, it } from "vitest";

import { HeroSection } from "./hero-section";
import { FeaturesSection } from "./features-section";
import { ProductShowcase } from "./product-showcase";
import { HowItWorks } from "./how-it-works";
import { CTASection } from "./cta-section";
import { MarketingHeader } from "./marketing-header";
import { MarketingFooter } from "./marketing-footer";

describe("Milicsi AI Marketing", () => {
  it("renders the homepage hero", () => {
    render(<HeroSection isAuthenticated={false} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Work with AI,\s*all in one place\./,
    );

    expect(
      screen.getByRole("link", {
        name: "Get Started",
      }),
    ).toHaveAttribute("href", "/sign-up");
  });

  it("routes authenticated users to the workspace", () => {
    render(<HeroSection isAuthenticated />);

    expect(
      screen.getByRole("link", {
        name: "Open Workspace",
      }),
    ).toHaveAttribute("href", "/chat");
  });

  it("renders the three feature headings", () => {
    render(<FeaturesSection />);

    for (const name of ["AI Chat", "Image Generation", "Image Editing"]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("uses the correct V1 feature routes", () => {
    render(<FeaturesSection />);

    expect(
      screen.getByRole("link", {
        name: "Generate Images",
      }),
    ).toHaveAttribute("href", "/images");

    expect(
      screen.getByRole("link", {
        name: "Edit Images",
      }),
    ).toHaveAttribute("href", "/images/edit");
  });

  it("renders code-built product previews", () => {
    const { container } = render(<ProductShowcase />);

    expect(
      screen.getByRole("heading", {
        name: "A closer look at the workspace",
      }),
    ).toBeInTheDocument();

    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("preserves showcase navigation", () => {
    render(<ProductShowcase />);

    expect(
      screen.getByRole("link", {
        name: "Explore AI Chat",
      }),
    ).toHaveAttribute("href", "/chat");

    expect(
      screen.getByRole("link", {
        name: "Explore Image Generation",
      }),
    ).toHaveAttribute("href", "/images");

    expect(
      screen.getByRole("link", {
        name: "Explore Image Editing",
      }),
    ).toHaveAttribute("href", "/images/edit");
  });

  it("renders three onboarding steps", () => {
    render(<HowItWorks />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("renders the authenticated final CTA", () => {
    render(<CTASection isAuthenticated />);

    expect(
      screen.getByRole("link", {
        name: "Open Workspace",
      }),
    ).toHaveAttribute("href", "/chat");
  });

  it("opens and closes mobile navigation", () => {
    render(<MarketingHeader isAuthenticated={false} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Open menu",
      }),
    );

    expect(
      screen.getByRole("button", {
        name: "Close menu",
      }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Close menu",
      }),
    );

    expect(
      screen.getByRole("button", {
        name: "Open menu",
      }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("renders footer product navigation", () => {
    render(<MarketingFooter />);

    expect(
      screen.getByRole("link", {
        name: "Image Generation",
      }),
    ).toHaveAttribute("href", "/images");
  });
});
