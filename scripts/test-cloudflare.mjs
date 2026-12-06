import { writeFile } from "node:fs/promises";

import Cloudflare from "cloudflare";
import sharp from "sharp";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;

const generationModel = "@cf/black-forest-labs/flux-1-schnell";

const editingModel = "@cf/black-forest-labs/flux-2-klein-4b";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_RESPONSE_BYTES = 20 * 1024 * 1024;

if (!accountId || !/^[a-f0-9]{32}$/i.test(accountId)) {
  throw new Error("Invalid CLOUDFLARE_ACCOUNT_ID.");
}

if (!apiToken) {
  throw new Error("Missing CLOUDFLARE_API_TOKEN.");
}

const client = new Cloudflare({
  apiToken,
  timeout: 90_000,
  maxRetries: 0,
});

/**
 * Reads and validates an image response.
 */
async function readImage(response) {
  console.log("Provider status:", response.status);

  if (!response.ok) {
    await response.body?.cancel();

    throw new Error(`Cloudflare request failed: HTTP ${response.status}`);
  }

  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("Empty provider response.");
  }

  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel();

        throw new Error("Provider response too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const data = JSON.parse(Buffer.concat(chunks, total).toString("utf8"));

  const encoded = data.result?.image;

  if (
    data.success !== true ||
    typeof encoded !== "string" ||
    encoded.length === 0 ||
    encoded.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 ||
    encoded.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)
  ) {
    throw new Error("Invalid provider response.");
  }

  const bytes = Buffer.from(encoded, "base64");

  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid image size.");
  }

  return bytes;
}

/**
 * Test image generation.
 */
async function testGeneration() {
  console.log("\nTesting image generation...");
  console.log("Model:", generationModel);

  const response = await client.ai
    .run(generationModel, {
      account_id: accountId,
      prompt:
        "A modern office with a wooden desk, laptop, plants and natural sunlight.",
      steps: 4,
    })
    .asResponse();

  const bytes = await readImage(response);

  const image = await sharp(bytes, {
    limitInputPixels: 40_000_000,
  })
    .jpeg({ quality: 90 })
    .toBuffer();

  await writeFile("test-cloudflare-image.jpg", image);

  console.log("Image generation: PASS");

  return image;
}

/**
 * Test image editing.
 */
async function testEditing(sourceBytes) {
  console.log("\nTesting image editing...");
  console.log("Model:", editingModel);

  const reference = await sharp(sourceBytes, {
    limitInputPixels: 40_000_000,
  })
    .resize({
      width: 511,
      height: 511,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 90 })
    .toBuffer();

  const form = new FormData();

  form.append(
    "prompt",
    "Change the office lighting to warm cinematic sunset lighting while preserving the furniture.",
  );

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
    `${accountId}/ai/run/${editingModel}`;

  const response = await fetch(endpoint, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${apiToken}`,
    },

    body: form,

    signal: AbortSignal.timeout(120_000),

    redirect: "error",
  });

  const bytes = await readImage(response);

  const image = await sharp(bytes, {
    limitInputPixels: 40_000_000,
  })
    .jpeg({ quality: 90 })
    .toBuffer();

  await writeFile("test-cloudflare-edit.jpg", image);

  console.log("Image editing: PASS");
}

try {
  const generatedImage = await testGeneration();

  await testEditing(generatedImage);

  console.log("\nAll Cloudflare image tests passed.");
} catch (error) {
  console.error(
    "\nCloudflare test failed:",
    error instanceof Error ? error.name : "UnknownError",
  );

  if (error && typeof error.status === "number") {
    console.error("HTTP status:", error.status);
  }

  process.exitCode = 1;
}
