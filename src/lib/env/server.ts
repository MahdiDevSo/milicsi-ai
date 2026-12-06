/**
 * Milicsi AI V1
 * Production environment validation.
 *
 * No secrets are returned to the client.
 * This module has no runtime side effects
 * until validation is explicitly called.
 */

import { z } from "zod";

const requiredString = z.string().trim().min(1);

const productionSchema = z.object({
  DATABASE_URL: z.string().url(),

  BETTER_AUTH_URL: z.string().url(),

  BETTER_AUTH_SECRET: z.string().min(32),

  GOOGLE_CLIENT_ID: requiredString,
  GOOGLE_CLIENT_SECRET: requiredString,

  OPENROUTER_API_KEY: requiredString,
  OPENROUTER_MODEL: requiredString,

  CLOUDFLARE_ACCOUNT_ID: requiredString,
  CLOUDFLARE_API_TOKEN: requiredString,

  CLOUDFLARE_IMAGE_MODEL: z.literal("@cf/black-forest-labs/flux-1-schnell"),

  CLOUDFLARE_IMAGE_EDIT_MODEL: z.literal(
    "@cf/black-forest-labs/flux-2-klein-4b",
  ),

  BLOB_READ_WRITE_TOKEN: requiredString,
});

export type ProductionEnv = z.infer<typeof productionSchema>;

export type EnvironmentValidationResult =
  | {
      success: true;
      data: ProductionEnv;
    }
  | {
      success: false;
      errors: string[];
    };

export function validateProductionEnv(
  values: Record<string, string | undefined>,
): EnvironmentValidationResult {
  const parsed = productionSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: invalid or missing value`,
      ),
    };
  }

  const env = parsed.data;
  const errors: string[] = [];

  try {
    const database = new URL(env.DATABASE_URL);

    if (!["postgresql:", "postgres:"].includes(database.protocol)) {
      errors.push("DATABASE_URL: PostgreSQL protocol required");
    }

    const host = database.hostname.toLowerCase();

    if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
      errors.push("DATABASE_URL: local database not allowed");
    }

    if (!(host.endsWith(".neon.tech") || host.endsWith(".neon.build"))) {
      errors.push("DATABASE_URL: expected Neon host");
    }

    const sslMode = database.searchParams.get("sslmode");

    if (!["require", "verify-ca", "verify-full"].includes(sslMode ?? "")) {
      errors.push("DATABASE_URL: SSL mode required");
    }

    if (!database.username || !database.password) {
      errors.push("DATABASE_URL: credentials required");
    }
  } catch {
    errors.push("DATABASE_URL: invalid connection URL");
  }

  try {
    const authURL = new URL(env.BETTER_AUTH_URL);

    if (authURL.protocol !== "https:") {
      errors.push("BETTER_AUTH_URL: HTTPS required");
    }

    if (
      authURL.username ||
      authURL.password ||
      authURL.search ||
      authURL.hash ||
      authURL.pathname !== "/"
    ) {
      errors.push("BETTER_AUTH_URL: use origin only");
    }
  } catch {
    errors.push("BETTER_AUTH_URL: invalid URL");
  }

  if (env.BETTER_AUTH_SECRET === "GENERATE_YOUR_OWN_SECRET") {
    errors.push("BETTER_AUTH_SECRET: placeholder detected");
  }

  return errors.length === 0
    ? { success: true, data: env }
    : { success: false, errors };
}

export function assertProductionEnv(
  values: Record<string, string | undefined> = process.env,
): ProductionEnv {
  const result = validateProductionEnv(values);

  if (!result.success) {
    throw new Error(
      `Production configuration invalid:\n${result.errors.join("\n")}`,
    );
  }

  return result.data;
}
