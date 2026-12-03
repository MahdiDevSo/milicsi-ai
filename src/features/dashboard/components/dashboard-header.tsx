import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

interface DashboardHeaderProps {
  name: string;
}

export function DashboardHeader({ name }: DashboardHeaderProps) {
  const firstName = name.trim().split(/\s+/)[0] || "there";

  return (
    <header className="flex flex-col gap-6 border-b border-border pb-8 sm:gap-8 sm:pb-10 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 max-w-2xl">
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          <span>Milicsi Workspace</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-tight">
          Welcome back, {firstName}
          <span className="text-muted-foreground">.</span>
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
          Pick up where you left off. Your conversations, images, and creative
          tools are all here.
        </p>
      </div>

      <Link
        href="/chat"
        className="inline-flex min-h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Open AI Chat
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Link>
    </header>
  );
}
