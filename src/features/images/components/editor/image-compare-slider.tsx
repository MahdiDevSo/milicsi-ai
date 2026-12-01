"use client";

import { useState } from "react";

interface ImageCompareSliderProps {
  beforeUrl: string;
  afterUrl: string;
}

/**
 * Adaptive before/after comparison.
 * The original image determines the canvas dimensions.
 * The range input handles keyboard and touch.
 */
export function ImageCompareSlider({
  beforeUrl,
  afterUrl,
}: ImageCompareSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="flex w-fit max-w-full min-w-0 flex-col gap-3">
      {/* Adaptive comparison canvas */}
      <div
        className="relative w-fit max-w-full select-none overflow-hidden rounded-lg"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeUrl}
          alt=""
          draggable={false}
          className="block h-auto max-h-[55dvh] w-auto max-w-full object-contain"
        />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterUrl}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain object-center"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />

        {/* Comparison divider */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-brand-green shadow-md"
          style={{ left: `${position}%` }}
        />
      </div>

      {/* Comparison controls */}
      <div className="flex w-full min-w-0 items-center gap-2 rounded-lg bg-surface-muted px-2 py-1.5">
        <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
          Edited
        </span>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="h-7 min-w-0 flex-1 cursor-ew-resize accent-brand-green focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="Reveal edited image"
          aria-valuetext={`${position}% edited image revealed`}
        />

        <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
          Original
        </span>
      </div>
    </div>
  );
}
