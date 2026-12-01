import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";

import type { ImageOperation } from "../../types/image-editor.types";

interface ImageOperationStatusProps {
  operation: ImageOperation;
}

const cardClass =
  "min-w-0 shrink-0 rounded-2xl border border-line bg-surface p-4";

/**
 * Display observable operation state.
 *
 * Upload percentages represent transmitted bytes.
 * AI editing has no estimated percentage.
 *
 * Compact layout for the side panel: long messages wrap instead of
 * overflowing (min-w-0 + break-words).
 */
export function ImageOperationStatus({ operation }: ImageOperationStatusProps) {
  if (operation.stage === "idle") {
    return null;
  }

  if (operation.stage === "uploading") {
    const percentage = operation.percentage;

    return (
      <div
        className={`${cardClass} space-y-3`}
        role="status"
        aria-live="polite"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground">
            Uploading image
          </p>

          <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
            {percentage === null ? "Uploading..." : `${percentage}%`}
          </span>
        </div>

        {percentage !== null ? (
          <progress
            value={percentage}
            max={100}
            aria-label="Image upload progress"
            className="block h-2 w-full overflow-hidden rounded-full accent-brand-green"
          />
        ) : (
          <div
            role="progressbar"
            aria-label="Uploading image"
            aria-valuetext="Progress unknown"
            className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
          >
            <div className="h-full w-1/3 animate-pulse rounded-full bg-brand-green motion-reduce:animate-none" />
          </div>
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">
          Transferring image to the server.
        </p>
      </div>
    );
  }

  if (operation.stage === "registering" || operation.stage === "editing") {
    const isEditing = operation.stage === "editing";

    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`${cardClass} flex items-start gap-3`}
      >
        <LoaderCircle
          className="mt-0.5 size-5 shrink-0 animate-spin text-brand-green motion-reduce:animate-none"
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1 space-y-1">
          <p className="wrap-break-word text-xs font-semibold text-foreground">
            {isEditing ? "Waiting for AI editing" : "Finishing image upload"}
          </p>

          <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
            {isEditing
              ? "The editing request is running. This may take some time."
              : "Transfer completed. Waiting for server confirmation."}
          </p>
        </div>
      </div>
    );
  }

  if (operation.stage === "completed") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`${cardClass} flex items-center gap-3 border-brand-green/25 bg-brand-green/5`}
      >
        <CheckCircle2
          className="size-5 shrink-0 text-brand-green"
          aria-hidden="true"
        />

        <p className="min-w-0 wrap-break-word text-xs font-medium leading-relaxed text-foreground">
          {operation.message}
        </p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex min-w-0 shrink-0 items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4"
    >
      <AlertCircle
        className="mt-0.5 size-5 shrink-0 text-destructive"
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-semibold text-foreground">
          Operation unsuccessful
        </p>

        <p className="wrap-break-word text-xs leading-relaxed text-destructive">
          {operation.message}
        </p>
      </div>
    </div>
  );
}
