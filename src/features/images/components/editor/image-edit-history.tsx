"use client";

import { WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { EditItem, ImageItem } from "../../types/image-editor.types";

import { getVersionLabel } from "../../utils/image-versions";

interface ImageEditHistoryProps {
  history: EditItem[];
  images: ImageItem[];
  isBusy: boolean;
  onReEdit: (imageId: string) => void;
  onViewComparison: (sourceImageId: string, outputImageId: string) => void;
}

export function ImageEditHistory({
  history,
  images,
  isBusy,
  onReEdit,
  onViewComparison,
}: ImageEditHistoryProps) {
  // Only currently loaded images can be opened.
  const availableIds = new Set(images.map((image) => image.id));

  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">
        Edit history
      </h2>

      {history.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface-muted px-4 py-6 text-center text-xs text-muted-foreground">
          No edits yet.
        </p>
      ) : (
        <ul className="min-w-0 space-y-2">
          {history.map((edit) => {
            const outputId = edit.outputImageId;
            const isCompleted =
              edit.status === "COMPLETED" && outputId !== null;
            const canReEdit = isCompleted && availableIds.has(outputId);
            const canCompare =
              canReEdit && availableIds.has(edit.sourceImageId);

            return (
              <li
                key={edit.id}
                className="min-w-0 space-y-3 rounded-xl border border-line bg-background p-3 transition-colors hover:border-ring/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 text-xs font-semibold text-foreground">
                    {getVersionLabel(edit, history)}
                  </p>

                  <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-medium capitalize text-muted-foreground">
                    {edit.status.toLowerCase()}
                  </span>
                </div>

                <p
                  title={edit.prompt}
                  className="line-clamp-2 wrap-break-word text-xs leading-relaxed text-muted-foreground"
                >
                  {edit.prompt}
                </p>

                {isCompleted && outputId && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy || !canReEdit}
                      onClick={() => onReEdit(outputId)}
                    >
                      <WandSparkles
                        className="mr-1.5 size-3.5"
                        aria-hidden="true"
                      />
                      Re-edit
                    </Button>

                    <button
                      type="button"
                      disabled={isBusy || !canCompare}
                      onClick={() =>
                        onViewComparison(edit.sourceImageId, outputId)
                      }
                      className="rounded-lg px-2 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      View comparison
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
