"use client";

import Image from "next/image";
import { Download } from "lucide-react";

import type { ImageItem } from "../../types/image-editor.types";

interface ImageGalleryProps {
  images: ImageItem[];
  selectedImageId: string | null;
  isBusy: boolean;
  onSelect: (imageId: string) => void;
}

export function ImageGallery({
  images,
  selectedImageId,
  isBusy,
  onSelect,
}: ImageGalleryProps) {
  if (images.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Or select an existing image</h2>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {images.map((image) => {
          const isSelected = selectedImageId === image.id;

          return (
            <div key={image.id} className="space-y-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onSelect(image.id)}
                aria-label={`Select image: ${image.prompt}`}
                aria-pressed={isSelected}
                className={`w-full overflow-hidden rounded-lg border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isSelected ? "border-brand-green" : "border-line"
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.prompt}
                  width={180}
                  height={180}
                  unoptimized
                  className="aspect-square w-full object-cover"
                />
              </button>

              <a
                href={`/api/images/${image.id}?download=1`}
                aria-label={`Download image: ${image.prompt}`}
                className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-foreground hover:underline"
              >
                <Download size={14} aria-hidden="true" />
                Download
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
