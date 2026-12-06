"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { useRouter } from "next/navigation";
import { Camera, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/layout/user-avatar";

interface ProfilePhotoControlProps {
  name: string;
  image: string | null;
}

interface ProfilePhotoResponse {
  success?: boolean;
  image?: string | null;
  error?: string;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024;

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function ProfilePhotoControl({ name, image }: ProfilePhotoControlProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentImage, setCurrentImage] = useState(image);
  const [previousImage, setPreviousImage] = useState(image);

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Synchronize with refreshed server data.
  if (previousImage !== image) {
    setPreviousImage(image);
    setCurrentImage(image);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file || isPending) return;

    setError("");
    setSuccess("");

    if (
      file.size === 0 ||
      file.size > MAX_FILE_BYTES ||
      !ACCEPTED_TYPES.has(file.type)
    ) {
      setError("Choose a JPG, PNG or WebP image under 2 MB.");
      event.target.value = "";
      return;
    }

    setIsPending(true);

    try {
      const formData = new FormData();
      formData.set("file", file);

      const response = await fetch("/api/settings/profile/photo", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
      });

      const result: ProfilePhotoResponse = await response.json();

      if (!response.ok) {
        setError(
          result.error ?? "Unable to upload your photo. Please try again.",
        );
        return;
      }

      if (
        result.success !== true ||
        typeof result.image !== "string" ||
        !result.image.trim()
      ) {
        setError("Invalid profile photo response.");
        return;
      }

      setCurrentImage(result.image);
      setSuccess("Profile photo updated successfully.");

      router.refresh();
    } catch {
      setError("Unable to upload your photo. Please try again.");
    } finally {
      setIsPending(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemove() {
    if (isPending || !currentImage) return;

    setIsPending(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/settings/profile/photo", {
        method: "DELETE",
        credentials: "same-origin",
      });

      const result: ProfilePhotoResponse = await response.json();

      if (!response.ok) {
        setError(
          result.error ?? "Unable to remove your photo. Please try again.",
        );
        return;
      }

      if (result.success !== true || result.image !== null) {
        setError("Invalid profile photo response.");
        return;
      }

      setCurrentImage(null);
      setSuccess("Profile photo removed.");

      router.refresh();
    } catch {
      setError("Unable to remove your photo. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-5 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center">
        <UserAvatar
          key={currentImage ?? "initials"}
          name={name}
          image={currentImage}
          size="lg"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-foreground">
              Profile photo
            </h4>

            <p className="text-xs leading-5 text-muted-foreground">
              JPG, PNG or WebP. Maximum 2 MB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Choose profile photo"
              onChange={handleFileChange}
              disabled={isPending}
              className="sr-only"
              tabIndex={-1}
            />

            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-10 gap-2 rounded-lg px-4"
            >
              {currentImage ? (
                <Camera className="size-4" aria-hidden="true" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}

              {isPending
                ? "Processing..."
                : currentImage
                  ? "Change Photo"
                  : "Upload Photo"}
            </Button>

            {currentImage && (
              <Button
                type="button"
                variant="ghost"
                disabled={isPending}
                onClick={handleRemove}
                className="min-h-10 gap-2 rounded-lg px-3 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="rounded-lg border border-brand-green/25 bg-brand-green/10 px-3.5 py-3 text-sm text-foreground"
        >
          {success}
        </p>
      )}
    </div>
  );
}
