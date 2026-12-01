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

/**
 * Responsive image gallery.
 * Images wrap into new rows without horizontal scrolling.
 */
export function ImageGallery({
  images,
  selectedImageId,
  isBusy,
  onSelect,
}: ImageGalleryProps) {
  if (images.length === 0) return null;

  return (
    <section
      aria-label="Your images"
      className="w-full min-w-0 max-w-full space-y-3 rounded-2xl border border-line bg-surface p-3 sm:p-4"
    >
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Your images
        </h2>

        <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
          {images.length}
        </span>
      </div>

      {/* Responsive gallery without horizontal scrolling */}
      <ul className="grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {images.map((image) => {
          const isSelected = selectedImageId === image.id;

          return (
            <li key={image.id} className="group relative min-w-0">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onSelect(image.id)}
                aria-label={`Select image: ${image.prompt}`}
                aria-pressed={isSelected}
                className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-surface-muted transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? "border-brand-green ring-2 ring-brand-green/20"
                    : "border-line hover:border-brand-green/50"
                }`}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 33vw, (max-width: 1279px) 25vw, (max-width: 1535px) 20vw, 16vw"
                  className="object-cover"
                />
              </button>

              <a
                href={`/api/images/${image.id}?download=1`}
                download
                aria-label={`Download image: ${image.prompt}`}
                title="Download"
                className="absolute right-1 top-1 z-10 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Download size={13} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
