import "server-only";

import Cloudflare from "cloudflare";

const GENERATION_MODEL = "@cf/black-forest-labs/flux-1-schnell";

const EDITING_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";

/**
 * Validates the server-side Cloudflare configuration.
 */
export function getCloudflareConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !/^[a-f0-9]{32}$/i.test(accountId)) {
    throw new Error("Invalid CLOUDFLARE_ACCOUNT_ID.");
  }

  if (!apiToken) {
    throw new Error("Missing CLOUDFLARE_API_TOKEN.");
  }

  const imageModel = process.env.CLOUDFLARE_IMAGE_MODEL || GENERATION_MODEL;

  const imageEditModel =
    process.env.CLOUDFLARE_IMAGE_EDIT_MODEL || EDITING_MODEL;

  if (imageModel !== GENERATION_MODEL || imageEditModel !== EDITING_MODEL) {
    throw new Error("Unsupported Cloudflare image model.");
  }

  return {
    accountId,
    apiToken,
    imageModel: GENERATION_MODEL,
    imageEditModel: EDITING_MODEL,
  };
}

/**
 * Creates a server-side Cloudflare SDK client.
 */
export function getCloudflareClient() {
  const { apiToken } = getCloudflareConfig();

  return new Cloudflare({
    apiToken,
    timeout: 90_000,
    maxRetries: 0,
  });
}
