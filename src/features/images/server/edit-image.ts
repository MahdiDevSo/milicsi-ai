import "server-only";

import sharp from "sharp";

import { getCloudflareConfig } from "@/lib/cloudflare";

import {
  detectImageType,
  MAX_IMAGE_BYTES,
  parseCloudflareImage,
} from "./cloudflare-image-response";

// Preserve the existing API route import.
export { detectImageType };

const MAX_INPUT_PIXELS = 40_000_000;

const MAX_REFERENCE_SIZE = 511;

/**
 * Prepares a reference image for Cloudflare.
 *
 * The original stored image is never modified.
 */
async function prepareReferenceImage(sourceBytes: Buffer) {
  // Validate the source before sending it to Cloudflare.
  if (sourceBytes.length === 0 || sourceBytes.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid source image size.");
  }

  detectImageType(sourceBytes);

  const reference = await sharp(sourceBytes, {
    limitInputPixels: MAX_INPUT_PIXELS,
    failOn: "error",
  })
    .rotate()
    .resize({
      width: MAX_REFERENCE_SIZE,
      height: MAX_REFERENCE_SIZE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .flatten({
      background: "#ffffff",
    })
    .jpeg({
      quality: 90,
    })
    .toBuffer();

  if (reference.length === 0 || reference.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid reference image size.");
  }

  return reference;
}

export async function editImage(input: {
  prompt: string;
  sourceBytes: Buffer;
}) {
  const { accountId, apiToken, imageEditModel } = getCloudflareConfig();

  const reference = await prepareReferenceImage(input.sourceBytes);

  // Reference image for the editing model.
  const form = new FormData();

  form.append("prompt", input.prompt);

  form.append("width", "1024");
  form.append("height", "1024");

  form.append(
    "input_image_0",
    new Blob([Uint8Array.from(reference)], {
      type: "image/jpeg",
    }),
    "reference.jpg",
  );

  const endpoint =
    `https://api.cloudflare.com/client/v4/accounts/` +
    `${accountId}/ai/run/${imageEditModel}`;

  const response = await fetch(endpoint, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${apiToken}`,
    },

    body: form,

    signal: AbortSignal.timeout(120_000),

    cache: "no-store",

    redirect: "error",
  });

  return parseCloudflareImage(response, imageEditModel);
}
