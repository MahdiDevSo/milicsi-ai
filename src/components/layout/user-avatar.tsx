"use client";

import Image from "next/image";
import { useState } from "react";
import { UserRound } from "lucide-react";

interface UserAvatarProps {
  name: string;
  image?: string | null;
  size?: "sm" | "lg";
}

const PRIVATE_BLOB_HOST = ".private.blob.vercel-storage.com";

function isPrivateBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" && url.hostname.endsWith(PRIVATE_BLOB_HOST)
    );
  } catch {
    return false;
  }
}

export function UserAvatar({ name, image, size = "sm" }: UserAvatarProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const dimensions = size === "lg" ? 64 : 36;

  const imageUrl = image?.trim() || null;

  const imageSource = imageUrl
    ? isPrivateBlobUrl(imageUrl)
      ? "/api/settings/profile/photo/image"
      : imageUrl
    : null;

  const showImage = imageSource !== null && failedImage !== imageUrl;

  return (
    <span
      role="img"
      aria-label={`${name}'s profile picture`}
      className={`
        relative flex shrink-0 items-center
        justify-center overflow-hidden rounded-full
        border border-border bg-surface-muted
        font-semibold text-foreground
        ${size === "lg" ? "size-16 text-lg" : "size-9 text-xs"}
      `}
    >
      {showImage ? (
        <Image
          key={imageUrl}
          src={imageSource}
          alt=""
          width={dimensions}
          height={dimensions}
          sizes={`${dimensions}px`}
          unoptimized
          onError={() => setFailedImage(imageUrl)}
          className="size-full object-cover"
        />
      ) : (
        initials || (
          <UserRound
            className={size === "lg" ? "size-6" : "size-4"}
            aria-hidden="true"
          />
        )
      )}
    </span>
  );
}
