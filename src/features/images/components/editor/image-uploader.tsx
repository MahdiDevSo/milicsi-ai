"use client";

import { ImagePlus } from "lucide-react";
import { useDropzone } from "react-dropzone";

interface ImageUploaderProps {
  isBusy: boolean;
  isUploading: boolean;
  onUpload: (file: File) => Promise<void>;
  onError: (message: string) => void;
}

export function ImageUploader({
  isBusy,
  isUploading,
  onUpload,
  onError,
}: ImageUploaderProps) {
  // Validate basic file restrictions before uploading.
  // The backend must independently validate all files.
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
    },
    multiple: false,
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
    disabled: isBusy,

    onDropAccepted: (files) => {
      const file = files[0];

      if (file) {
        void onUpload(file);
      }
    },

    onDropRejected: () => {
      onError("Select one PNG, JPEG or WebP image up to 4 MiB.");
    },
  });

  return (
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
          aria-hidden="true"
        />

        <p className="text-sm font-medium" role="status" aria-live="polite">
          {isUploading
            ? "Uploading image..."
            : isDragActive
              ? "Drop your image here"
              : "Drag an image here or click to browse"}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          PNG, JPEG, WebP · Maximum 4 MiB
        </p>
      </div>
    </section>
  );
}
