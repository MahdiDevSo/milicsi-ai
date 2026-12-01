import { BrainCircuit, ImageIcon, Lightbulb, WandSparkles } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";

const capabilities = [
  {
    icon: Lightbulb,
    title: "Explore ideas",
    description: "Think, learn, and solve problems.",
  },
  {
    icon: BrainCircuit,
    title: "Ask anything",
    description: "Get answers and explore topics.",
  },
  {
    icon: ImageIcon,
    title: "Create images",
    description: "Turn your ideas into images.",
  },
  {
    icon: WandSparkles,
    title: "Edit images",
    description: "Refine and transform your images.",
  },
] as const;

/**
 * Compact Milicsi AI welcome screen.
 *
 * Designed to fit above the chat composer
 * without requiring welcome-area scrolling.
 */
export function ChatWelcome() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col items-center justify-center px-4 py-2 text-center sm:px-6"
    >
      {/* Brand */}
      <div className="mb-3 flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-navy sm:size-10">
        <BrandLogo variant="icon" width={24} />
      </div>

      {/* Welcome heading */}
      <h1
        id="welcome-heading"
        className="font-brand text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-3xl"
      >
        What can I help you with?
      </h1>

      <p className="mt-2 max-w-lg text-xs leading-5 text-muted-foreground sm:text-sm">
        Ask questions, explore ideas, create and edit images with Milicsi AI.
      </p>

      {/* Compact capability cards */}
      <div className="mt-5 grid w-full grid-cols-2 gap-2 sm:mt-6 sm:gap-3 lg:grid-cols-4">
        {capabilities.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex min-w-0 items-start gap-2.5 rounded-lg border border-border bg-surface p-3 text-left lg:flex-col"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                <Icon className="size-4 text-foreground" aria-hidden="true" />
              </span>

              <div className="min-w-0">
                <h2 className="text-xs font-semibold text-foreground sm:text-sm">
                  {item.title}
                </h2>

                <p className="mt-1 text-[11px] leading-4 text-muted-foreground sm:text-xs sm:leading-5">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
