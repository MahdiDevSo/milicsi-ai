"use client";

import { Download, Trash2, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ImageEditorActionsProps {
  sourceImageId: string;
  outputImageId: string;
  canReEdit: boolean;
  isBusy: boolean;
  onReEdit: (imageId: string) => void;
  onDelete: (imageId: string) => void;
}

const linkClass =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-ring/40 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2";

/**
 * Actions for the displayed source/output pair.
 * Downloads use authenticated GET links.
 * Only Delete starts a confirmed deletion workflow.
 */
export function ImageEditorActions({
  sourceImageId,
  outputImageId,
  canReEdit,
  isBusy,
  onReEdit,
  onDelete,
}: ImageEditorActionsProps) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isBusy || !canReEdit}
        onClick={() => onReEdit(outputImageId)}
        className="h-9 shrink-0 gap-2 rounded-lg border-brand-green/30 bg-brand-green/10 px-3 text-xs font-medium transition-colors hover:bg-brand-green/20"
      >
        <WandSparkles className="size-3.5 shrink-0" aria-hidden="true" />
        Re-edit
      </Button>

      {/* Download original image */}
      <a
        href={`/api/images/${sourceImageId}?download=1`}
        download
        className={linkClass}
      >
        <Download size={14} aria-hidden="true" />
        Original
      </a>

      {/* Download edited image */}
      <a
        href={`/api/images/${outputImageId}?download=1`}
        download
        className={linkClass}
      >
        <Download size={14} aria-hidden="true" />
        Edited
      </a>

      {/* Delete only after user confirmation */}
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isBusy}
        onClick={() => onDelete(outputImageId)}
        className="size-9 shrink-0 rounded-lg border-destructive/20 bg-destructive/5 p-0 text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
        aria-label="Delete edited image"
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
