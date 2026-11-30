import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";

import type { ImageOperation } from "../../types/image-editor.types";

interface ImageOperationStatusProps {
  operation: ImageOperation;
}

/**
 * Display observable operation state.
 *
 * Upload percentages represent transmitted bytes.
 * AI editing has no estimated percentage.
 */
export function ImageOperationStatus({ operation }: ImageOperationStatusProps) {
  if (operation.stage === "idle") {
    return null;
  }

  if (operation.stage === "uploading") {
    const percentage = operation.percentage;

    return (
      <div
        className="space-y-2 rounded-xl border border-line bg-surface p-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">Uploading image</p>

          <span className="text-xs text-muted-foreground">
            {percentage === null ? "Uploading..." : `${percentage}%`}
          </span>
        </div>

        {percentage !== null ? (
          <progress
            value={percentage}
            max={100}
            aria-label="Image upload progress"
            className="h-2 w-full accent-[#7BD456]"
          />
        ) : (
          <div
            role="progressbar"
            aria-label="Uploading image"
            aria-valuetext="Progress unknown"
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full w-1/3 animate-pulse rounded-full bg-[#7BD456]" />
          </div>
        )}

        <p className="text-xs text-muted-foreground">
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
        className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4"
      >
        <LoaderCircle
          className="size-5 shrink-0 animate-spin text-[#7BD456]"
          aria-hidden="true"
        />

        <div className="space-y-1">
          <p className="text-sm font-medium">
            {isEditing ? "Waiting for AI editing" : "Finishing image upload"}
          </p>

          <p className="text-xs text-muted-foreground">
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
        className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4"
      >
        <CheckCircle2
          className="size-5 shrink-0 text-[#7BD456]"
          aria-hidden="true"
        />

        <p className="text-sm font-medium">{operation.message}</p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4"
    >
      <AlertCircle
        className="mt-0.5 size-5 shrink-0 text-destructive"
        aria-hidden="true"
      />

      <div className="space-y-1">
        <p className="text-sm font-medium">Operation unsuccessful</p>

        <p className="text-sm text-destructive">{operation.message}</p>
      </div>
    </div>
  );
}
