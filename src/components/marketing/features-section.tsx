import Link from "next/link";

import {
  ArrowUpRight,
  ImagePlus,
  MessageSquare,
  WandSparkles,
} from "lucide-react";

import { BrandContainer } from "@/components/brand/brand-container";
import { MARKETING } from "@/lib/marketing";

const features = [
  {
    id: "chat",
    icon: MessageSquare,
    label: "AI Chat",
    description:
      "Ask questions, explore ideas and work through problems. Conversations are saved so you can return to them.",
    href: MARKETING.routes.chat,
    action: "Open AI Chat",
  },
  {
    id: "generate",
    icon: ImagePlus,
    label: "Image Generation",
    description:
      "Describe a scene and get an image. Everything you create is kept in your gallery.",
    href: MARKETING.routes.imageGeneration,
    action: "Generate Images",
  },
  {
    id: "edit",
    icon: WandSparkles,
    label: "Image Editing",
    description:
      "Upload an image, describe your changes and get a new version. Your original stays untouched.",
    href: MARKETING.routes.imageEditing,
    action: "Edit Images",
  },
] as const;

/**
 * Official Milicsi AI V1 Features Section.
 *
 * Clean editorial layout.
 * Responsive design with global Light/Dark support.
 * Preserves existing content, routes, and functionality.
 */
export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-24 border-b border-border bg-surface py-20 sm:py-24 lg:py-28"
    >
      <BrandContainer>
        {/* Section heading */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2
            id="features-heading"
            className="max-w-xl font-brand text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl lg:col-span-7"
          >
            Everything you need,
            <span className="block">in one workspace.</span>
          </h2>

          <p className="max-w-md text-base leading-7 text-muted-foreground lg:col-span-5">
            Chat, generate images and edit your creations without switching
            between tools.
          </p>
        </div>

        {/* Feature rows */}
        <ul className="mt-12 divide-y divide-border border-y border-border sm:mt-14">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <li key={feature.id}>
                <div className="grid gap-5 py-7 sm:py-8 lg:grid-cols-12 lg:items-center lg:gap-8">
                  {/* Feature name */}
                  <div className="flex items-center gap-4 lg:col-span-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                      <Icon
                        className="size-5 text-foreground"
                        aria-hidden="true"
                      />
                    </span>

                    <h3 className="text-lg font-semibold text-foreground">
                      {feature.label}
                    </h3>
                  </div>

                  {/* Feature description */}
                  <p className="max-w-prose text-sm leading-7 text-muted-foreground sm:text-base lg:col-span-5">
                    {feature.description}
                  </p>

                  {/* Clean navigation */}
                  <div className="lg:col-span-3 lg:text-right">
                    <Link
                      href={feature.href}
                      className="group/link inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-foreground transition-colors hover:text-brand-green-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:hover:text-brand-green"
                    >
                      <span>{feature.action}</span>

                      <ArrowUpRight
                        className="size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-current motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </BrandContainer>
    </section>
  );
}
