import { BrainCircuit, ImageIcon, Sparkles } from "lucide-react";

// Preview the core features of Garaad AI.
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
    description: "Turn your imagination into visuals.",
  },
];

export function ChatWelcome() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-12 text-center"
    >
      {/* Brand symbol */}
      <div className="mb-7 flex size-16 items-center justify-center rounded-2xl bg-brand-navy text-brand-green">
        <BrainCircuit size={32} strokeWidth={1.7} aria-hidden="true" />
      </div>

      {/* Welcome heading */}
      <h1
        id="welcome-heading"
        className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
      >
        What can I help you with?
      </h1>

      {/* Welcome description */}
      <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
        Welcome to Garaad AI. Your space to explore ideas, learn new things, and
        create with artificial intelligence.
      </p>

      {/* Capability cards */}
      <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
        {capabilities.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="
                rounded-card border border-line
                bg-surface p-5 text-left shadow-panel
                transition-colors duration-200
                hover:border-brand-green
              "
            >
              {/* Feature icon */}
              <div
                className="
                  mb-4 flex size-10 items-center
                  justify-center rounded-control
                  bg-accent/15 text-foreground
                "
              >
                <Icon size={21} aria-hidden="true" />
              </div>

              {/* Feature title */}
              <h2 className="text-sm font-semibold text-foreground">
                {item.title}
              </h2>

              {/* Feature description */}
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Upcoming features notice */}
      <p className="mt-8 text-xs text-muted-foreground">
        Chat and image generation are coming in later phases.
      </p>
    </section>
  );
}
