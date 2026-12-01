import Link from "next/link";

import { BrandLogo } from "@/components/brand/brand-logo";
import { BrandContainer } from "@/components/brand/brand-container";

import { BRAND } from "@/lib/brand";
import { MARKETING } from "@/lib/marketing";

const groups = [
  {
    title: "Product",
    links: [
      {
        label: "AI Chat",
        href: MARKETING.routes.chat,
      },
      {
        label: "Image Generation",
        href: MARKETING.routes.imageGeneration,
      },
      {
        label: "Image Editing",
        href: MARKETING.routes.imageEditing,
      },
    ],
  },
  {
    title: "Explore",
    links: [
      {
        label: "Features",
        href: "/#features",
      },
      {
        label: "Showcase",
        href: "/#showcase",
      },
      {
        label: "How It Works",
        href: "/#how-it-works",
      },
    ],
  },
] as const;

const legalLinks = [
  {
    label: "Privacy Policy",
    href: MARKETING.routes.privacy,
  },
  {
    label: "Terms of Service",
    href: MARKETING.routes.terms,
  },
  {
    label: "Contact",
    href: MARKETING.routes.contact,
  },
] as const;

/**
 * Official Milicsi AI V1 Marketing Footer.
 *
 * - Clean responsive layout
 * - Official brand identity
 * - Centralized application routes
 * - Accessible navigation
 * - Global Light/Dark theme support
 */
export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <BrandContainer>
        {/* Main footer */}
        <div className="grid gap-x-10 gap-y-12 py-14 sm:grid-cols-2 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          {/* Brand information */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-6">
            <BrandLogo
              variant="horizontal"
              href={MARKETING.routes.home}
              width={150}
            />

            <p className="max-w-sm text-sm leading-7 text-muted-foreground">
              {BRAND.description}
            </p>
          </div>

          {/* Navigation groups */}
          {groups.map((group, index) => (
            <nav
              key={group.title}
              aria-label={`${group.title} navigation`}
              className={
                index === 0 ? "lg:col-span-3 lg:col-start-7" : "lg:col-span-3"
              }
            >
              <h2 className="text-sm font-semibold text-foreground">
                {group.title}
              </h2>

              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-9 items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Footer bottom */}
        <div className="flex flex-col gap-5 border-t border-border py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-muted-foreground">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>

          {/* Legal and contact navigation */}
          <nav aria-label="Legal and contact navigation">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </BrandContainer>
    </footer>
  );
}
