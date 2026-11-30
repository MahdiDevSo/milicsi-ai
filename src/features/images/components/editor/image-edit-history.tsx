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
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Edit History</h2>

      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground">No edits yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {history.map((edit) => {
            const outputId = edit.outputImageId;

            const isCompleted =
              edit.status === "COMPLETED" && outputId !== null;

            const canReEdit = isCompleted && availableIds.has(outputId);

            const canCompare =
              canReEdit && availableIds.has(edit.sourceImageId);

            return (
              <article
                key={edit.id}
                className="space-y-3 rounded-xl border border-line bg-surface p-4"
              >
                {/* Version depth derived from loaded history. */}
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">
                    {getVersionLabel(edit, history)}
                  </p>

                  <span className="text-xs text-muted-foreground">
                    {edit.status}
                  </span>
                </div>

                <p className="line-clamp-2 text-sm">{edit.prompt}</p>

                {/* Failed or incomplete edits have no output actions. */}
                {isCompleted && outputId && (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy || !canReEdit}
                      onClick={() => onReEdit(outputId)}
                    >
                      <WandSparkles
                        className="mr-2 size-4"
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
                      className="text-sm font-medium underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      View comparison
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
