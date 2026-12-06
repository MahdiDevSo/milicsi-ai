import { describe, expect, it } from "vitest";

import { validateProductionEnv } from "./server";

const validEnv = {
  DATABASE_URL:
    "postgresql://user:password@ep-test-pooler.us-east-1.aws.neon.tech/app?sslmode=require",

  BETTER_AUTH_URL: "https://milicsi.example.com",

  BETTER_AUTH_SECRET: "a".repeat(48),

  GOOGLE_CLIENT_ID: "google-client",
  GOOGLE_CLIENT_SECRET: "google-secret",

  OPENROUTER_API_KEY: "test-key",
  OPENROUTER_MODEL: "test/chat-model",

  CLOUDFLARE_ACCOUNT_ID: "test-account",
  CLOUDFLARE_API_TOKEN: "test-token",

  CLOUDFLARE_IMAGE_MODEL: "@cf/black-forest-labs/flux-1-schnell",

  CLOUDFLARE_IMAGE_EDIT_MODEL: "@cf/black-forest-labs/flux-2-klein-4b",

  BLOB_READ_WRITE_TOKEN: "test-blob-token",
};

describe("Production environment", () => {
  it("accepts valid configuration", () => {
    const result = validateProductionEnv(validEnv);

    expect(result.success).toBe(true);
  });

  it("rejects local database", () => {
    const result = validateProductionEnv({
      ...validEnv,
      DATABASE_URL: "postgresql://user:pass@localhost:5432/app",
    });

    expect(result.success).toBe(false);
  });

  it("requires HTTPS auth URL", () => {
    const result = validateProductionEnv({
      ...validEnv,
      BETTER_AUTH_URL: "http://example.com",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an insecure auth secret", () => {
    const result = validateProductionEnv({
      ...validEnv,
      BETTER_AUTH_SECRET: "short",
    });

    expect(result.success).toBe(false);
  });

  it("rejects missing Cloudflare token", () => {
    const result = validateProductionEnv({
      ...validEnv,
      CLOUDFLARE_API_TOKEN: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an unexpected editing model", () => {
    const result = validateProductionEnv({
      ...validEnv,
      CLOUDFLARE_IMAGE_EDIT_MODEL: "wrong-model",
    });

    expect(result.success).toBe(false);
  });
});
