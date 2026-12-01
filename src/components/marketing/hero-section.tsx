import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  ImagePlus,
  MessageSquareText,
  WandSparkles,
} from "lucide-react";

import { BrandContainer } from "@/components/brand/brand-container";
import { MARKETING } from "@/lib/marketing";

interface AuthCTAProps {
  isAuthenticated: boolean;
}

const capabilities = [
  {
    title: "AI Chat",
    description: "Ask questions and continue conversations.",
    icon: MessageSquareText,
    href: MARKETING.routes.chat,
  },
  {
    title: "Image Generation",
    description: "Create and manage your images.",
    icon: ImagePlus,
    href: MARKETING.routes.imageGeneration,
  },
  {
    title: "Image Editing",
    description: "Edit images and compare versions.",
    icon: WandSparkles,
    href: MARKETING.routes.imageEditing,
  },
] as const;

/**
 * Official Milicsi AI landing page hero.
 *
 * - Clean editorial design
 * - Authentication-aware navigation
 * - Accessible product links
 * - Responsive Light/Dark theme
 * - No decorative effects or fake previews
 */
export function HeroSection({ isAuthenticated }: AuthCTAProps) {
  const destination = isAuthenticated
    ? MARKETING.routes.chat
    : MARKETING.routes.signUp;

  const actionLabel = isAuthenticated ? "Open Workspace" : "Get Started";

  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border bg-background"
    >
      <BrandContainer className="py-16 sm:py-24 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Main content */}
          <div className="min-w-0 lg:col-span-7">
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Milicsi AI Workspace
            </p>

            <h1
              id="hero-heading"
              className="max-w-3xl font-brand text-4xl font-semibold leading-[1.08] tracking-tight text-foreground text-balance sm:text-5xl lg:text-[64px]"
            >
              Work with AI,
              <span className="block">all in one place.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              Chat with AI, create images and edit your work in one workspace.
              Keep your conversations, generated images and editing history
              organized and easy to access.
            </p>

            {/* Authentication-aware actions */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={destination}
                className="milicsi-focus inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-green px-6 text-sm font-semibold text-brand-navy transition-colors hover:brightness-95"
              >
                {actionLabel}

                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <Link
                href="#showcase"
                className="milicsi-focus inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Explore the workspace
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Product navigation */}
          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                <h2 className="text-sm font-semibold text-foreground">
                  Explore Milicsi AI
                </h2>

                <span className="text-xs text-muted-foreground">
                  Three tools
                </span>
              </div>

              <div className="divide-y divide-border">
                {capabilities.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6 sm:py-6"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                        <Icon
                          className="size-5 text-foreground"
                          aria-hidden="true"
                        />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">
                          {item.title}
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-muted-foreground sm:text-sm">
                          {item.description}
                        </span>
                      </span>

                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </BrandContainer>
    </section>
  );
}
