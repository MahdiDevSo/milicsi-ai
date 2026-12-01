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
      <div className="workspace-scroll min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
        <div
          className={`mx-auto flex w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8 ${
            isEmpty ? "min-h-full justify-center" : ""
          }`}
        >
          {/* Workspace heading */}
          <header
            className={
              isEmpty
                ? "mb-6 text-center"
                : "mb-6 flex items-center gap-3 border-b border-line pb-5"
            }
          >
            <div
              className={`flex shrink-0 items-center justify-center bg-brand-navy text-brand-green ${
                isEmpty
                  ? "mx-auto mb-4 size-14 rounded-2xl"
                  : "size-10 rounded-xl"
              }`}
            >
              <ImagePlus
                className={isEmpty ? "size-7" : "size-5"}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h1
                className={`font-semibold tracking-tight text-foreground ${
                  isEmpty ? "text-2xl sm:text-3xl" : "text-lg"
                }`}
              >
                Imagine something new.
              </h1>

              <p
                className={`text-muted-foreground ${
                  isEmpty ? "mt-2 text-sm" : "mt-0.5 text-xs"
                }`}
              >
                Create beautiful images with Milicsi AI.
              </p>
            </div>
          </header>

          {/* Loading state */}
          {isPending && (
            <div
              role="status"
              aria-live="polite"
              className="mx-auto mb-6 flex aspect-video w-full max-w-xs flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface-muted"
            >
              <LoaderCircle
                size={26}
                className="animate-spin text-primary motion-reduce:animate-none"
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Your images
              </h2>

              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-muted-foreground">
                {images.length} {images.length === 1 ? "image" : "images"}
              </span>
            </div>
          )}

          {/* Responsive image gallery */}
          <div className="grid min-w-0 grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {images.map((image) => (
              <article
                key={image.id}
                className="group min-w-0 overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-ring/50"
              >
                {/* Fit the entire image without cropping. */}
                <div className="relative aspect-square overflow-hidden bg-surface-muted">
                  <Image
                    src={image.url}
                    alt={image.prompt}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw"
                    className="object-contain"
                  />

                  {/* Download action */}
                  <a
                    href={`${image.url}?download=1`}
                    download
                    aria-label="Download image"
                    title="Download image"
                    className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Download size={16} aria-hidden="true" />
                  </a>
                </div>

                {/* Image description */}
                <div className="border-t border-line px-3 py-2.5">
                  <p
                    title={image.prompt}
                    className="line-clamp-2 wrap-break-word text-xs leading-5 text-muted-foreground"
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
        className="mx-auto w-full max-w-3xl shrink-0 bg-background px-4 pb-4 pt-3 sm:px-6"
      >
        {/* Error feedback */}
        {error && (
          <p
            role="alert"
            className="mb-3 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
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
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="flex items-center gap-2 rounded-full border border-line bg-surface-muted px-3 py-1.5 text-xs font-medium text-foreground">
                <ImagePlus size={15} aria-hidden="true" />
                Create image
              </span>

              <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                {prompt.length}/2000
              </span>
            </div>

            <Button
              type="submit"
              size="icon"
              disabled={!canGenerate}
              aria-label="Generate image"
              className="size-10 shrink-0 rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
            >
              {isPending ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin motion-reduce:animate-none"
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
