import { describe, expect, it } from "vitest";

import { BRAND } from "./brand";

describe("Milicsi AI official brand", () => {
  it("uses the correct product identity", () => {
    expect(BRAND.name).toBe("Milicsi AI");
    expect(BRAND.shortName).toBe("Milicsi");
  });

  it("preserves official brand colors", () => {
    expect(BRAND.colors).toEqual({
      navy: "#1E2E3E",
      green: "#7BD456",
      white: "#FFFFFF",
    });
  });

  it("references all original logo assets", () => {
    expect(BRAND.logos).toEqual({
      primary: "/brand/primary-horizontal.svg",
      dark: "/brand/dark-transparent.svg",
      icon: "/brand/icon-only.svg",
      monochrome: "/brand/monochrome-navy.svg",
      appIcon: "/brand/app-icon.png",
    });
  });

  it("includes all V1 product capabilities", () => {
    expect(BRAND.description).toContain("chat");
    expect(BRAND.description).toContain("image generation");
    expect(BRAND.description).toContain("image editing");
  });
});
