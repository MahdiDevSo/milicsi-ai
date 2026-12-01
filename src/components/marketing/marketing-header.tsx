"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { BrandContainer } from "@/components/brand/brand-container";
import { ThemeToggle } from "@/components/theme-toggle";
import { MARKETING } from "@/lib/marketing";

interface MarketingHeaderProps {
  isAuthenticated: boolean;
}

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

/**
 * Responsive public marketing navigation.
 *
 * Supports authentication-aware actions,
 * global theme switching, and accessible mobile navigation.
 */
export function MarketingHeader({ isAuthenticated }: MarketingHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const destination = isAuthenticated
    ? MARKETING.routes.chat
    : MARKETING.routes.signUp;

  const actionLabel = isAuthenticated ? "Open Workspace" : "Get Started";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <BrandContainer>
        <div className="flex h-[72px] items-center justify-between gap-5">
          {/* Brand */}
          <BrandLogo variant="horizontal" href="/" width={160} priority />

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center lg:flex"
          >
            <ul className="flex items-center gap-9">
              {MARKETING.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`text-sm font-medium text-muted-foreground underline-offset-8 transition-colors hover:text-foreground hover:underline ${focus}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-5 lg:flex">
            <ThemeToggle />

            {!isAuthenticated && (
              <Link
                href={MARKETING.routes.signIn}
                className={`text-sm font-medium text-foreground underline-offset-8 hover:underline ${focus}`}
              >
                Sign In
              </Link>
            )}

            <Link
              href={destination}
              className={`inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-green px-5 text-sm font-semibold text-brand-navy transition-colors hover:brightness-95 ${focus}`}
            >
              {actionLabel}
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-controls="marketing-mobile-menu"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((value) => !value)}
              className={`flex size-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted ${focus}`}
            >
              {isOpen ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        <nav
          id="marketing-mobile-menu"
          aria-label="Mobile navigation"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
          className={`border-t border-border pb-6 pt-2 lg:hidden ${
            isOpen ? "block" : "hidden"
          }`}
        >
          <ul className="divide-y divide-border">
            {MARKETING.navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`block py-4 text-base font-medium text-foreground ${focus}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}

            {!isAuthenticated && (
              <li>
                <Link
                  href={MARKETING.routes.signIn}
                  onClick={() => setIsOpen(false)}
                  className={`block py-4 text-base font-medium text-foreground ${focus}`}
                >
                  Sign In
                </Link>
              </li>
            )}
          </ul>

          <Link
            href={destination}
            onClick={() => setIsOpen(false)}
            className={`mt-4 flex min-h-12 items-center justify-center rounded-lg bg-brand-green px-4 text-sm font-semibold text-brand-navy transition-colors hover:brightness-95 ${focus}`}
          >
            {actionLabel}
          </Link>
        </nav>
      </BrandContainer>
    </header>
  );
}
