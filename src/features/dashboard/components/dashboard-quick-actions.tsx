import Link from "next/link";

import {
  ArrowUpRight,
  ImagePlus,
  MessageSquareText,
  Settings2,
  WandSparkles,
} from "lucide-react";

const actions = [
  {
    title: "AI Chat",
    description: "Continue exploring ideas.",
    href: "/chat",
    icon: MessageSquareText,
  },
  {
    title: "Image Generation",
    description: "Turn your ideas into images.",
    href: "/images",
    icon: ImagePlus,
  },
  {
    title: "Image Editing",
    description: "Refine your existing images.",
    href: "/images/edit",
    icon: WandSparkles,
  },
  {
    title: "Settings",
    description: "Personalize your workspace.",
    href: "/settings",
    icon: Settings2,
  },
] as const;

export function DashboardQuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading" className="min-w-0">
      <header className="mb-5">
        <h2
          id="quick-actions-heading"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Quick Access
        </h2>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Everything you need, one click away.
        </p>
      </header>

      <nav
        aria-label="Dashboard quick actions"
        className="overflow-hidden rounded-xl border border-border bg-surface"
      >
        <ul className="divide-y divide-border">
          {actions.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex min-h-[76px] items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-muted">
                    <Icon
                      className="size-[18px] text-foreground"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">
                      {item.title}
                    </span>

                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                      {item.description}
                    </span>
                  </span>

                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
