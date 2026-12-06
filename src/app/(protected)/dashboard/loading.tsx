export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-full min-w-0 bg-background"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <div className="space-y-9 sm:space-y-11">
          {/* Header skeleton */}
          <div className="space-y-5 border-b border-border pb-8 sm:pb-10">
            <div className="h-3 w-32 animate-pulse rounded bg-surface-muted" />

            <div className="h-10 w-full max-w-sm animate-pulse rounded-lg bg-surface-muted" />

            <div className="h-4 w-full max-w-lg animate-pulse rounded bg-surface-muted" />
          </div>

          {/* Statistics skeleton */}
          <div className="grid divide-y divide-border rounded-xl border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="space-y-4 px-6 py-6">
                <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />

                <div className="h-10 w-16 animate-pulse rounded bg-surface-muted" />

                <div className="h-3 w-36 max-w-full animate-pulse rounded bg-surface-muted" />
              </div>
            ))}
          </div>

          {/* Content skeleton */}
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="h-6 w-40 animate-pulse rounded bg-surface-muted" />

              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 border-b border-border py-3"
                >
                  <div className="size-11 shrink-0 animate-pulse rounded-lg bg-surface-muted" />

                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />

                    <div className="h-3 w-1/3 animate-pulse rounded bg-surface-muted" />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-5 lg:col-span-5">
              <div className="h-6 w-36 animate-pulse rounded bg-surface-muted" />

              <div className="space-y-3 rounded-xl border border-border p-5">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="flex items-center gap-3 py-2">
                    <div className="size-10 shrink-0 animate-pulse rounded-lg bg-surface-muted" />

                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />

                      <div className="h-3 w-40 max-w-full animate-pulse rounded bg-surface-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <span className="sr-only">Loading your workspace...</span>
    </div>
  );
}
