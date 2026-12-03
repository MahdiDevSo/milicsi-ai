import { Images, MessageSquareText, WandSparkles } from "lucide-react";

import type { DashboardStats as DashboardStatsData } from "../types/dashboard.types";

interface DashboardStatsProps {
  stats: DashboardStatsData;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const items = [
    {
      label: "Conversations",
      value: stats.conversations,
      icon: MessageSquareText,
      description: "Saved conversations",
    },
    {
      label: "Generated Images",
      value: stats.generatedImages,
      icon: Images,
      description: "Images in your workspace",
    },
    {
      label: "Image Edits",
      value: stats.imageEdits,
      icon: WandSparkles,
      description: "Completed edits",
    },
  ] as const;

  return (
    <section aria-label="Workspace statistics">
      <div className="grid grid-cols-1 divide-y divide-border rounded-xl border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="min-w-0 px-5 py-5 sm:px-6 sm:py-6 lg:px-7"
            >
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Icon
                  className="size-4 shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

                <h2 className="text-xs font-medium sm:text-sm">{item.label}</h2>
              </div>

              <p className="mt-4 text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl">
                {item.value.toLocaleString("en-US")}
              </p>

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
