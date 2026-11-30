"use client";

import Image from "next/image";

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

export function ImageComparison({
  source,
  outputId,
  images,
  isBusy,
  isEditing,
  onReEdit,
  onDelete,
}: ImageComparisonProps) {
  if (!source) {
    return null;
  }

  // A result is actionable only if it exists in loaded data.
  const outputExists = images.some((image) => image.id === outputId);

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      {/* Source image preview */}
      <div className="space-y-2">
        <h2 className="font-semibold">Original</h2>

        <Image
          src={source.url}
          alt="Original selected image"
          width={800}
          height={800}
          unoptimized
          className="aspect-square w-full rounded-xl border border-line bg-surface object-contain"
        />
      </div>

      {/* Edited output preview */}
      <div className="space-y-2">
        <h2 className="font-semibold">Edited result</h2>

        {outputId ? (
          <div className="space-y-3">
            <Image
              src={`/api/images/${outputId}`}
              alt="AI-edited image"
              width={800}
              height={800}
              unoptimized
              className="aspect-square w-full rounded-xl border border-line bg-surface object-contain"
            />

            <ImageEditorActions
              sourceImageId={source.id}
              outputImageId={outputId}
              canReEdit={outputExists}
              isBusy={isBusy}
              onReEdit={onReEdit}
              onDelete={onDelete}
            />
          </div>
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-line bg-surface-muted p-6 text-center">
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              {isEditing
                ? "AI is editing your image..."
                : "Your edited image will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* Interactive before and after comparison */}
      {source && outputId && (
        <div className="sm:col-span-2">
          <ImageCompareSlider
            beforeUrl={source.url}
            afterUrl={`/api/images/${outputId}`}
          />
        </div>
      )}
    </section>
  );
}
