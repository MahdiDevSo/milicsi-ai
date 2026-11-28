import { z } from "zod";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// Validate a buffered OpenRouter response.
const imageResponseSchema = z.object({
  data: z
    .array(
      z.object({
        b64_json: z.string().min(1),
        media_type: z
          .enum(["image/png", "image/jpeg", "image/webp"])
          .optional(),
      }),
    )
    .min(1),
});

// Detect supported file formats using image signatures.
export function detectImageType(bytes: Buffer) {
  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return "image/png" as const;
  }

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg" as const;
  }

  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp" as const;
  }

  throw new Error("Unsupported image format.");
}

export async function editImage(input: {
  prompt: string;
  sourceBytes: Buffer;
}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_EDIT_MODEL;

  if (!apiKey || !model) {
    throw new Error("Image editing is not configured.");
  }

  // Validate the source before sending it to OpenRouter.
  if (
    input.sourceBytes.length === 0 ||
    input.sourceBytes.length > MAX_IMAGE_BYTES
  ) {
    throw new Error("Invalid source image size.");
  }

  const sourceMimeType = detectImageType(input.sourceBytes);

  const sourceBase64 = input.sourceBytes.toString("base64");

  const response = await fetch("https://openrouter.ai/api/v1/images", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt: input.prompt,

      // Reference image for the editing model.
      input_references: [
        {
          type: "image_url",
          image_url: {
            url: `data:${sourceMimeType};base64,${sourceBase64}`,
          },
        },
      ],
    }),
    signal: AbortSignal.timeout(120_000),
    cache: "no-store",
  });

  if (!response.ok) {
    // Log the status, never credentials or image contents.
    console.error("OpenRouter image editing failed:", response.status);

    throw new Error("Image editing provider failed.");
  }

  // Limit the encoded response to avoid excessive memory usage.
  const contentLength = Number(response.headers.get("content-length") ?? 0);

  if (contentLength > 20 * 1024 * 1024) {
    await response.body?.cancel();
    throw new Error("Image response too large.");
  }

  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("Empty image provider response.");
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > 20 * 1024 * 1024) {
        await reader.cancel();
        throw new Error("Image response too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const rawResponse = Buffer.concat(chunks);

  const result = imageResponseSchema.parse(
    JSON.parse(rawResponse.toString("utf8")),
  );

  const encodedImage = result.data[0].b64_json;

  // Do not decode excessively large Base64 content.
  if (encodedImage.length > 14_000_000) {
    throw new Error("Generated image exceeds size limit.");
  }

  const outputBytes = Buffer.from(encodedImage, "base64");

  if (outputBytes.length === 0 || outputBytes.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid generated image size.");
  }

  const mimeType = detectImageType(outputBytes);

  if (result.data[0].media_type && result.data[0].media_type !== mimeType) {
    throw new Error("Generated image type mismatch.");
  }

  return {
    bytes: outputBytes,
    mimeType,
    model,
  };
}
