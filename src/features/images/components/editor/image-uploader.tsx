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
  // Client checks are convenience only; the backend validates every file.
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
      if (file) void onUpload(file);
    },
    onDropRejected: () => {
      onError("Select one PNG, JPEG or WebP image up to 4 MiB.");
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`flex min-w-0 shrink-0 cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 ${
        isDragActive
          ? "border-brand-green bg-brand-green/10"
          : "border-line bg-surface hover:border-brand-green/50 hover:bg-surface-muted"
      } ${isBusy ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <input {...getInputProps()} />

      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-brand-green">
        <ImagePlus size={20} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <p
          className="wrap-break-word text-sm font-semibold tracking-tight text-foreground"
          role="status"
          aria-live="polite"
        >
          {isUploading
            ? "Uploading image..."
            : isDragActive
              ? "Drop your image here"
              : "Upload an image"}
        </p>

        <p className="wrap-break-word text-[11px] leading-relaxed text-muted-foreground">
          Drag and drop or click. PNG, JPEG, WebP, up to 4 MiB.
        </p>
      </div>
    </div>
  );
}
