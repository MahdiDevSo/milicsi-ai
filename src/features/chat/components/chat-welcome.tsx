"use client";

import { BrainCircuit, ImageIcon, Sparkles } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";

// Preview the main capabilities of Milicsi AI.
const capabilities = [
  {
    icon: Sparkles,
    title: "Explore ideas",
    description: "Think, learn, and solve problems.",
  },
  {
    icon: BrainCircuit,
    title: "Ask anything",
    description: "Get helpful answers with AI.",
  },
  {
    icon: ImageIcon,
    title: "Create images",
    description: "Turn ideas into visuals.",
  },
];

export function ChatWelcome() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="
        mx-auto flex w-full max-w-3xl
        flex-col items-center
        px-4 py-5 text-center
        sm:px-6
        lg:min-h-0 lg:flex-1 lg:justify-center lg:py-2
      "
    >
      {/* Brand icon */}
      <div className="mb-3 flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy sm:mb-5 sm:size-12">
        <BrandLogo variant="icon" width={28} />
      </div>

      {/* Main heading */}
      <h1
        id="welcome-heading"
        className="text-xl font-semibold tracking-tight text-foreground sm:text-3xl"
      >
        What can I help you with?
      </h1>

      {/* Short description */}
      <p className="mt-2 max-w-md text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
        Explore ideas, ask questions, and create with Milicsi AI.
      </p>

      {/* Responsive capability cards */}
      <div className="mt-5 grid w-full gap-2 sm:mt-8 sm:grid-cols-3 sm:gap-3 lg:mt-6">
        {capabilities.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="
                flex items-center gap-3 rounded-xl
                border border-line bg-surface
                p-3 text-left transition-colors
                hover:border-brand-green
                sm:block sm:p-4
                lg:p-3
              "
            >
              {/* Feature icon */}
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-foreground sm:mb-3">
                <Icon size={19} aria-hidden="true" />
              </div>

              {/* Feature title */}
              <div>
                <h2 className="text-xs font-semibold text-foreground sm:text-sm">
                  {item.title}
                </h2>

                {/* Feature description */}
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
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
