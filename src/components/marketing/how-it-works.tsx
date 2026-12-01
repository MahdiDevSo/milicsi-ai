import { BrandContainer } from "@/components/brand/brand-container";

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Sign up and open the Milicsi AI workspace.",
  },
  {
    number: "02",
    title: "Choose your tool",
    description:
      "Start a conversation, generate an image or edit an existing one.",
  },
  {
    number: "03",
    title: "Keep what you make",
    description:
      "Conversations, images and edits are saved, so you can come back to them.",
  },
] as const;

/**
 * Milicsi AI V1 onboarding sequence.
 *
 * Clean editorial layout with responsive spacing
 * and centralized Light/Dark theme colors.
 */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 border-b border-border bg-surface py-20 sm:py-24 lg:py-28"
    >
      <BrandContainer>
        {/* Section heading */}
        <div className="max-w-2xl">
          <h2
            id="how-it-works-heading"
            className="font-brand text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl"
          >
            Get started in three steps
          </h2>

          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Create your account, choose a tool and start working in Milicsi AI.
          </p>
        </div>

        {/* Steps */}
        <ol className="mt-12 grid gap-10 sm:mt-14 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li key={step.number} className="border-t border-border pt-6">
              {/* Step number */}
              <span
                aria-hidden="true"
                className="font-brand text-sm font-semibold tracking-wide text-muted-foreground"
              >
                {step.number}
              </span>

              {/* Step title */}
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                <span className="sr-only">Step {Number(step.number)}:</span>

                {step.title}
              </h3>

              {/* Step description */}
              <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground sm:text-base">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </BrandContainer>
    </section>
  );
}
