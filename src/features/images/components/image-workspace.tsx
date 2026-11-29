"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import Image from "next/image";
import { ArrowUp, Download, ImagePlus, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ImageItem {
  id: string;
  prompt: string;
  url: string;
}

interface ImageWorkspaceProps {
  initialImages: ImageItem[];
}

export function ImageWorkspace({ initialImages }: ImageWorkspaceProps) {
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState(initialImages);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const canGenerate = prompt.trim().length >= 5 && !isPending;

  const isEmpty = images.length === 0 && !isPending;

  // Submit an image generation request.
  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canGenerate) return;

    setIsPending(true);
    setError("");

    try {
      const response = await fetch("/api/images", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          prompt: prompt.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Generation failed.");
      }

      const image: ImageItem = await response.json();

      // Show the latest image first.
      setImages((previous) => [image, ...previous]);
      setPrompt("");
    } catch {
      setError("Unable to generate your image. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
      {/* Single scrollable image workspace */}
      <div className="workspace-scroll min-h-0 min-w-0 flex-1">
        <div
          className={`mx-auto flex w-full max-w-6xl flex-col px-4 py-6 sm:px-6 ${
            isEmpty ? "min-h-full justify-center" : ""
          }`}
        >
          {/* Workspace heading */}
          <header className="mb-8 text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-navy text-brand-green">
              <ImagePlus size={25} aria-hidden="true" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Imagine something new.
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Create beautiful images with Milicsi AI.
            </p>
          </header>

          {/* Loading state */}
          {isPending && (
            <div
              role="status"
              aria-live="polite"
              className="mx-auto mb-6 flex aspect-video w-full max-w-sm flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface-muted"
            >
              <LoaderCircle
                size={26}
                className="animate-spin text-primary"
                aria-hidden="true"
              />

              <p className="text-sm font-medium text-foreground">
                Creating your image...
              </p>

              <p className="text-xs text-muted-foreground">
                Bringing your imagination to life.
              </p>
            </div>
          )}

          {/* Centered empty state */}
          {isEmpty && (
            <p className="text-center text-sm text-muted-foreground">
              Your generated images will appear here.
            </p>
          )}

          {/* Gallery heading */}
          {images.length > 0 && (
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                Your images
              </h2>

              <span className="text-xs text-muted-foreground">
                {images.length} {images.length === 1 ? "image" : "images"}
              </span>
            </div>
          )}

          {/* Responsive image gallery */}
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image) => (
              <article key={image.id} className="group min-w-0">
                {/* Fit the entire image without cropping. */}
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-muted">
                  <Image
                    src={image.url}
                    alt={image.prompt}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"
                    className="object-contain"
                  />

                  {/* Download action */}
                  <a
                    href={`${image.url}?download=1`}
                    download
                    aria-label="Download image"
                    title="Download image"
                    className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Download size={17} aria-hidden="true" />
                  </a>
                </div>

                {/* Image description */}
                <div className="px-1 pb-2 pt-3">
                  <p
                    title={image.prompt}
                    className="line-clamp-2 wrap-break-word text-sm leading-5 text-muted-foreground"
                  >
                    {image.prompt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed bottom image composer */}
      <form
        onSubmit={handleGenerate}
        className="mx-auto w-full max-w-3xl shrink-0 bg-background px-4 pb-3 pt-2 sm:px-6"
      >
        {/* Error feedback */}
        {error && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {/* Prompt input container */}
        <div className="rounded-3xl border border-line bg-surface p-3 shadow-sm transition-colors focus-within:border-ring">
          <Textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            disabled={isPending}
            maxLength={2000}
            aria-label="Image prompt"
            placeholder="Describe the image you want to create..."
            rows={1}
            className="scrollbar-hidden min-h-12 max-h-28 resize-none overflow-y-auto border-0 bg-transparent px-2 py-2 text-sm shadow-none outline-none focus-visible:ring-0 dark:bg-transparent"
          />

          {/* Composer toolbar */}
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex items-center gap-2 rounded-full border border-line bg-surface-muted px-3 py-1.5 text-xs font-medium text-foreground">
                <ImagePlus size={15} aria-hidden="true" />
                Create image
              </span>

              <span className="hidden text-xs text-muted-foreground sm:inline">
                {prompt.length}/2000
              </span>
            </div>

            <Button
              type="submit"
              size="icon"
              disabled={!canGenerate}
              aria-label="Generate image"
              className="size-9 shrink-0 rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
            >
              {isPending ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ArrowUp size={19} aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </form>
    </section>
  );
}
