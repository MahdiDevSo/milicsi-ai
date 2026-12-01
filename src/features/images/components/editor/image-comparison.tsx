"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

import type { ImageItem } from "../../types/image-editor.types";
import { ImageEditorActions } from "./image-editor-actions";
import { ImageCompareSlider } from "./image-compare-slider";

interface ImageComparisonProps {
  source: ImageItem | null;
  outputId: string | null;
  images: ImageItem[];
  isBusy: boolean;
  isEditing: boolean;
  onReEdit: (imageId: string) => void;
  onDelete: (imageId: string) => void;
}

type View = "compare" | "original" | "edited";

const VIEWS: { id: View; label: string }[] = [
  { id: "compare", label: "Compare" },
  { id: "original", label: "Original" },
  { id: "edited", label: "Edited" },
];

/** Adaptive canvas with three views and no image cropping. */
export function ImageComparison({
  source,
  outputId,
  images,
  isBusy,
  isEditing,
  onReEdit,
  onDelete,
}: ImageComparisonProps) {
  const [view, setView] = useState<View>("compare");

  if (!source) {
    return (
      <div className="flex min-h-72 w-full min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-surface p-5 text-center">
        <ImageIcon
          className="size-14 rounded-xl bg-surface-muted p-3.5 text-muted-foreground"
          aria-hidden="true"
        />

        <p className="text-sm font-semibold tracking-tight text-foreground">
          No image selected
        </p>

        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Upload an image or pick one below to start editing.
        </p>
      </div>
    );
  }

  const outputExists = images.some((image) => image.id === outputId);
  const outputUrl = outputId ? `/api/images/${outputId}` : null;

  // Fall back to the original when there is no result yet.
  const activeView: View = outputUrl ? view : "original";

  return (
    <section className="w-full min-w-0 space-y-3 rounded-xl border border-line bg-surface p-3">
      {/* Toolbar */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Canvas view"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1"
        >
          {VIEWS.map(({ id, label }) => {
            const disabled = id !== "original" && !outputUrl;

            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeView === id}
                disabled={disabled}
                onClick={() => setView(id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 ${
                  activeView === id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {outputId && (
          <ImageEditorActions
            sourceImageId={source.id}
            outputImageId={outputId}
            canReEdit={outputExists}
            isBusy={isBusy}
            onReEdit={onReEdit}
            onDelete={onDelete}
          />
        )}
      </div>

      {/* Adaptive image canvas */}
      <div className="flex w-full min-w-0 justify-center">
        <div className="relative w-fit max-w-full overflow-hidden rounded-lg">
          {activeView === "compare" && outputUrl ? (
            <ImageCompareSlider beforeUrl={source.url} afterUrl={outputUrl} />
          ) : (
            <Image
              src={
                activeView === "edited" && outputUrl ? outputUrl : source.url
              }
              alt={
                activeView === "edited"
                  ? "AI-edited image"
                  : "Original selected image"
              }
              width={0}
              height={0}
              unoptimized
              sizes="100vw"
              className="block h-auto max-h-[55dvh] w-auto max-w-full rounded-lg object-contain"
            />
          )}

          {isEditing && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/80 p-4 backdrop-blur-sm"
            >
              <p className="rounded-lg border border-line bg-surface px-4 py-3 text-center text-sm font-medium text-foreground shadow-sm">
                AI is editing your image...
              </p>
            </div>
          )}
        </div>
      </div>

      {!outputUrl && !isEditing && (
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Describe a change on the right. The edited result appears here.
        </p>
      )}
    </section>
  );
}
