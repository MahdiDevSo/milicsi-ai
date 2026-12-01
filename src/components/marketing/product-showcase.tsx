import Link from "next/link";

import { ArrowUpRight, Check } from "lucide-react";

import { BrandContainer } from "@/components/brand/brand-container";

import {
  ProductPreview,
  type PreviewType,
} from "@/components/marketing/product-previews";

import { MARKETING } from "@/lib/marketing";

const products = [
  {
    id: "chat",
    title: "AI Chat",
    headline: "Every idea starts with a conversation.",
    description:
      "Ask questions, explore ideas and continue your work with saved conversations and well-formatted responses.",
    href: MARKETING.routes.chat,
    features: [
      "Streaming AI responses",
      "Saved conversation history",
      "Markdown and code formatting",
    ],
  },
  {
    id: "images",
    title: "Image Generation",
    headline: "Turn your imagination into images.",
    description:
      "Describe a scene, generate images and access previous creations from your image gallery.",
    href: MARKETING.routes.imageGeneration,
    features: [
      "Text-to-image creation",
      "Saved image gallery",
      "Image downloads",
    ],
  },
  {
    id: "editor",
    title: "Image Editing",
    headline: "Refine without losing your original.",
    description:
      "Upload an image, describe your changes, compare results and return to previous editing versions.",
    href: MARKETING.routes.imageEditing,
    features: [
      "Before and after comparison",
      "Re-edit existing results",
      "Image version history",
    ],
  },
] as const satisfies ReadonlyArray<{
  id: PreviewType;
  title: string;
  headline: string;
  description: string;
  href: string;
  features: readonly string[];
}>;

/**
 * Official Milicsi AI Product Showcase.
 *
 * Light mode:
 * - Clean white background
 * - Subtle neutral preview frames
 * - Balanced spacing and readable typography
 *
 * Dark mode:
 * - Preserves existing semantic styling
 *
 * Existing routes, content and previews remain unchanged.
 */
export function ProductShowcase() {
  return (
    <section
      id="showcase"
      aria-labelledby="showcase-heading"
      className="scroll-mt-24 border-b border-border bg-white py-16 sm:py-20 lg:py-24 dark:bg-background"
    >
      <BrandContainer>
        {/* Section heading */}
        <div className="max-w-2xl">
          <h2
            id="showcase-heading"
            className="font-brand text-3xl font-semibold tracking-tight text-brand-navy text-balance sm:text-4xl dark:text-foreground"
          >
            A closer look at the workspace
          </h2>

          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Explore how Milicsi AI brings conversations, images and editing into
            one workspace.
          </p>
        </div>

        {/* Products */}
        <div className="mt-12 divide-y divide-border sm:mt-14">
          {products.map((product, index) => {
            const reversed = index % 2 === 1;

            return (
              <article
                key={product.id}
                aria-labelledby={`product-${product.id}`}
                className="grid min-w-0 items-center gap-8 py-12 first:pt-0 last:pb-0 sm:gap-10 sm:py-16 lg:grid-cols-12 lg:gap-12"
              >
                {/* Product information */}
                <div
                  className={`min-w-0 lg:col-span-5 ${
                    reversed ? "lg:order-2" : ""
                  }`}
                >
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {product.title}
                  </p>

                  <h3
                    id={`product-${product.id}`}
                    className="max-w-lg font-brand text-2xl font-semibold leading-tight tracking-tight text-brand-navy text-balance sm:text-3xl dark:text-foreground"
                  >
                    {product.headline}
                  </h3>

                  <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
                    {product.description}
                  </p>

                  {/* Capabilities */}
                  <ul className="mt-6 space-y-2.5">
                    {product.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm leading-6 text-foreground"
                      >
                        <Check
                          className="mt-1 size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Clean product navigation */}
                  <Link
                    href={product.href}
                    className="group/link mt-7 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-brand-navy transition-colors hover:text-brand-green-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:text-foreground dark:hover:text-brand-green"
                  >
                    <span>Explore {product.title}</span>

                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-current motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                {/* UI preview */}
                <div
                  className={`min-w-0 lg:col-span-7 ${
                    reversed ? "lg:order-1" : ""
                  }`}
                >
                  <div className="min-w-0 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 sm:p-4 lg:p-5 dark:border-border dark:bg-surface dark:sm:p-5 dark:lg:p-6">
                    <div aria-hidden="true" className="min-w-0">
                      <ProductPreview type={product.id} />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground dark:mt-4">
                      <span>Product preview</span>
                      <span>Milicsi AI</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </BrandContainer>
    </section>
  );
}
