
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import {
  Download,
  ImagePlus,
  LoaderCircle,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ImageItem {
  id: string;
  prompt: string;
  url: string;
}

interface EditItem {
  id: string;
  sourceImageId: string;
  outputImageId: string | null;
  prompt: string;
  status: string;
}

interface ImageEditorProps {
  initialImages: ImageItem[];
  initialEdits: EditItem[];
}

export function ImageEditor({
  initialImages,
  initialEdits,
}: ImageEditorProps) {
  const [images, setImages] = useState(initialImages);
  const [history, setHistory] = useState(initialEdits);

  const [sourceId, setSourceId] = useState<string | null>(
    initialImages[0]?.id ?? null,
  );

  const [outputId, setOutputId] = useState<string | null>(
    null,
  );

  const [prompt, setPrompt] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  const isBusy = isUploading || isEditing;
  const source = images.find((image) => image.id === sourceId);

  // Upload a new source image.
  async function uploadImage(file: File) {
    if (isBusy) return;

    setIsUploading(true);
    setError("");

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await fetch("/api/images/upload", {
        method: "POST",
        body: form,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const image: ImageItem = await response.json();

      setImages((previous) => [image, ...previous]);
      setSourceId(image.id);
      setOutputId(null);
    } catch {
      setError("Unable to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  // Drag and drop configuration.
  const {
    getRootProps,
    getInputProps,
    isDragActive,
  } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
    },
    multiple: false,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: isBusy,

    onDropAccepted: (files) => {
      const file = files[0];

      if (file) {
        void uploadImage(file);
      }
    },

    onDropRejected: () => {
      setError(
        "Select one PNG, JPEG or WebP image under 10 MB.",
      );
    },
  });

  // Request an AI-edited version.
  async function handleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const instruction = prompt.trim();

    if (
      isBusy ||
      !sourceId ||
      instruction.length < 5 ||
      instruction.length > 2000
    ) {
      return;
    }

    setIsEditing(true);
    setError("");
    setOutputId(null);

    try {
      const response = await fetch("/api/images/edit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sourceImageId: sourceId,
          prompt: instruction,
        }),
      });

      if (!response.ok) {
        throw new Error("Editing failed");
      }

      const result: {
        editId: string;
        image: { id: string; url: string };
      } = await response.json();

      setOutputId(result.image.id);

      // Display the new output immediately.
      setHistory((previous) => [
        {
          id: result.editId,
          sourceImageId: sourceId,
          outputImageId: result.image.id,
          prompt: instruction,
          status: "COMPLETED",
        },
        ...previous,
      ]);

      setImages((previous) => [
        {
          id: result.image.id,
          prompt: instruction,
          url: result.image.url,
        },
        ...previous,
      ]);
    } catch {
      setError("Unable to edit image. Please try again.");
    } finally {
      setIsEditing(false);
    }
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {/* Header */}
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            AI Image Editor
          </h1>
          <p className="text-sm text-muted-foreground">
            Transform images with Milicsi AI.
            Your original image stays unchanged.
          </p>
        </header>

        {/* Drag and drop upload */}
        <section className="space-y-3">
          <h2 className="font-semibold">1. Choose an image</h2>

          <div
            {...getRootProps()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              isDragActive
                ? "border-brand-green bg-surface-muted"
                : "border-line bg-surface hover:bg-surface-muted"
            }`}
          >
            <input {...getInputProps()} />

            <ImagePlus
              className="mx-auto mb-3 text-muted-foreground"
              size={28}
            />

            <p className="text-sm font-medium">
              {isUploading
                ? "Uploading image..."
                : isDragActive
                  ? "Drop your image here"
                  : "Drag an image here or click to browse"}
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              PNG, JPEG, WebP · Maximum 10 MB
            </p>
          </div>
        </section>

        {/* Existing image selection */}
        {images.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-semibold">
              Or select an existing image
            </h2>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setSourceId(image.id);
                    setOutputId(null);
                  }}
                  aria-label={`Select image: ${image.prompt}`}
                  aria-pressed={sourceId === image.id}
                  className={`overflow-hidden rounded-lg border-2 ${
                    sourceId === image.id
                      ? "border-brand-green"
                      : "border-line"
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
              ))}
            </div>
          </section>
        )}

        {/* Before / After comparison */}
        {source && (
          <section className="grid gap-4 sm:grid-cols-2">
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

                  <a
                    href={`/api/images/${outputId}?download=1`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    <Download size={16} />
                    Download edited image
                  </a>
                </div>
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-line bg-surface-muted p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    {isEditing
                      ? "AI is editing your image..."
                      : "Your edited image will appear here."}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Editing instructions */}
        <form
          onSubmit={handleEdit}
          className="space-y-4 rounded-xl border border-line bg-surface p-4"
        >
          <label
            htmlFor="edit-prompt"
            className="block font-semibold"
          >
            2. Describe your changes
          </label>

          <Textarea
            id="edit-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            maxLength={2000}
            disabled={isBusy}
            placeholder="Change the background, improve the lighting, or edit an object..."
            rows={4}
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={
              isBusy ||
              !sourceId ||
              prompt.trim().length < 5
            }
            className="gap-2"
          >
            {isBusy ? (
              <LoaderCircle
                className="animate-spin"
                size={17}
              />
            ) : (
              <WandSparkles size={17} />
            )}

            {isEditing ? "Editing image..." : "Generate edit"}
          </Button>
        </form>

        {/* Edit history */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">
            Edit History
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No edits yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {history.map((edit) => (
                <div
                  key={edit.id}
                  className="rounded-xl border border-line bg-surface p-3"
                >
                  <p className="mb-2 line-clamp-2 text-sm">
                    {edit.prompt}
                  </p>

                  <p className="mb-3 text-xs text-muted-foreground">
                    Status: {edit.status}
                  </p>

                  {edit.outputImageId && (
                    <button
                      type="button"
                      onClick={() => {
                        setSourceId(edit.sourceImageId);
                        setOutputId(edit.outputImageId);
                      }}
                      className="text-sm font-medium underline underline-offset-4"
                    >
                      View comparison
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
