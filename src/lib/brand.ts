/**
 * Official Milicsi AI brand configuration.
 *
 * Single source of truth for brand identity,
 * colors, descriptions, and original logo assets.
 */
export const BRAND = {
  name: "Milicsi AI",
  shortName: "Milicsi",

  description:
    "Your AI workspace for chat, image generation, and image editing.",

  colors: {
    navy: "#1E2E3E",
    green: "#7BD456",
    white: "#FFFFFF",
  },

  logos: {
    primary: "/brand/primary-horizontal.svg",
    dark: "/brand/dark-transparent.svg",
    icon: "/brand/icon-only.svg",
    monochrome: "/brand/monochrome-navy.svg",
    appIcon: "/brand/app-icon.png",
  },
} as const;

export type BrandLogoVariant = keyof typeof BRAND.logos;

export type BrandLogoMode = BrandLogoVariant | "horizontal";
