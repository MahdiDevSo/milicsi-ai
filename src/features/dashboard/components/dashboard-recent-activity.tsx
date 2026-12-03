import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  ImageIcon,
  MessageSquareText,
  WandSparkles,
} from "lucide-react";

import type { DashboardActivity } from "../types/dashboard.types";

interface DashboardRecentActivityProps {
  activity: DashboardActivity[];
}

const activityConfig = {
  chat: {
    icon: MessageSquareText,
    label: "Conversation",
  },
  image: {
    icon: ImageIcon,
    label: "Generated image",
  },
  edit: {
    icon: WandSparkles,
    label: "Image edit",
  },
} as const;

export function DashboardRecentActivity({
  activity,
}: DashboardRecentActivityProps) {
  return (
    <section aria-labelledby="recent-activity-heading" className="min-w-0">
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2
            id="recent-activity-heading"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Recent Activity
          </h2>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Your latest work across Milicsi AI.
          </p>
        </div>
      </header>

      {activity.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border px-5 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-surface-muted">
            <MessageSquareText
              className="size-5 text-muted-foreground"
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          <h3 className="mt-5 text-sm font-semibold text-foreground">
            No activity yet
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            Your conversations, generated images, and edits will appear here
            once you get started.
          </p>

          <Link
            href="/chat"
            className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Start a conversation
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {activity.map((item) => {
            const config = activityConfig[item.type];
            const Icon = config.icon;

            return (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={item.href}
                  className="group flex min-w-0 items-center gap-4 rounded-lg px-1 py-4 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface">
                    <Icon
                      className="size-[18px] text-muted-foreground"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {item.title}
                    </span>

                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      <span>{config.label}</span>

                      <span aria-hidden="true">·</span>

                      <time dateTime={item.createdAt}>
                        {new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </time>
                    </span>
                  </span>

                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
