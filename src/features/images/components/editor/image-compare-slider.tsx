"use client";

import { useState } from "react";

interface ImageCompareSliderProps {
  beforeUrl: string;
  afterUrl: string;
}

/**
 * Accessible before/after image comparison.
 *
 * Both images use identical dimensions and positioning.
 * The range input supports keyboard and touch interaction.
 */
export function ImageCompareSlider({
  beforeUrl,
  afterUrl,
}: ImageCompareSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
        aria-hidden="true"
      >
        {/* Original image forms the full background. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeUrl}
          alt=""
          className="absolute inset-0 size-full object-contain"
          draggable={false}
        />

        {/* Edited image maintains the same full canvas dimensions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterUrl}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full object-contain"
          style={{
            clipPath: `inset(0 ${100 - position}% 0 0)`,
          }}
        />

        {/* Visible comparison divider. */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
          style={{ left: `${position}%` }}
        />
      </div>

      <label
        htmlFor="image-compare-range"
        className="block text-sm font-medium"
      >
        Before and after comparison
      </label>

      <input
        id="image-compare-range"
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="w-full accent-[#7BD456]"
        aria-label="Reveal edited image"
        aria-valuetext={`${position}% edited image revealed`}
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Original</span>
        <span>Edited</span>
      </div>
    </div>
  );
}
