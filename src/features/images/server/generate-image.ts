import "server-only";

import { getCloudflareConfig } from "@/lib/cloudflare";

import { parseCloudflareImage } from "./cloudflare-image-response";

// Generate a single image using Cloudflare Workers AI.
export async function generateImage(prompt: string) {
  const { accountId, apiToken, imageModel } = getCloudflareConfig();

  const endpoint =
    `https://api.cloudflare.com/client/v4/accounts/` +
    `${accountId}/ai/run/${imageModel}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        prompt,
        steps: 4,
      }),

      signal: AbortSignal.timeout(90_000),
      cache: "no-store",
      redirect: "error",
    });

    console.info("Cloudflare image provider:", {
      status: response.status,
      contentType: response.headers.get("content-type"),
      model: imageModel,
    });

    // Validate, decode and return the generated image.
    return await parseCloudflareImage(response, imageModel);
  } catch (error) {
    console.error("Image generation provider failed.", {
      errorType: error instanceof Error ? error.name : "UnknownError",

      message:
        process.env.NODE_ENV === "development" && error instanceof Error
          ? error.message
          : "Image provider unavailable.",
    });

    throw new Error("Image generation failed.");
  }
}
