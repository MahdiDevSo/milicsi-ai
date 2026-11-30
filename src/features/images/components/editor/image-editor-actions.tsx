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

/**
 * Actions for the currently displayed source/output pair.
 *
 * Downloads use authenticated GET requests.
 * Only Delete starts a deletion workflow.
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
    <div className="flex flex-wrap items-center gap-3">
      {/* Start another edit using the current output. */}
      <Button
        type="button"
        variant="outline"
        disabled={isBusy || !canReEdit}
        onClick={() => onReEdit(outputImageId)}
      >
        <WandSparkles className="mr-2 size-4" aria-hidden="true" />
        Re-edit
      </Button>

      {/* Download the selected source independently. */}
      <a
        href={`/api/images/${sourceImageId}?download=1`}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Download size={16} aria-hidden="true" />
        Download Source
      </a>

      {/* Download the edited output without changing its source. */}
      <a
        href={`/api/images/${outputImageId}?download=1`}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Download size={16} aria-hidden="true" />
        Download Edited
      </a>

      {/* Deletion remains a separate, confirmed operation. */}
      <Button
        type="button"
        variant="outline"
        disabled={isBusy}
        onClick={() => onDelete(outputImageId)}
        className="text-destructive"
      >
        <Trash2 className="mr-2 size-4" aria-hidden="true" />
        Delete
      </Button>
    </div>
  );
}
