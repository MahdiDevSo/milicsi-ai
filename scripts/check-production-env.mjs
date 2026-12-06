/**
 * Milicsi AI V1
 * Production environment verification.
 *
 * Usage:
 * node scripts/check-production-env.mjs
 *
 * Read-only. Never prints secret values.
 */

const required = [
  "DATABASE_URL",
  "BETTER_AUTH_URL",
  "BETTER_AUTH_SECRET",

  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",

  "OPENROUTER_API_KEY",
  "OPENROUTER_MODEL",

  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_IMAGE_MODEL",
  "CLOUDFLARE_IMAGE_EDIT_MODEL",

  "BLOB_READ_WRITE_TOKEN",
];

const placeholders = [
  /^REPLACE_WITH/i,
  /^YOUR_/i,
  /^GENERATE_YOUR_OWN_SECRET$/i,
  /^your_account_id$/i,
  /^your_api_token$/i,
];

let failed = false;

for (const key of required) {
  const value = process.env[key]?.trim();

  if (!value) {
    console.error(`FAIL ${key}: missing`);
    failed = true;
    continue;
  }

  if (placeholders.some((regex) => regex.test(value))) {
    console.error(`FAIL ${key}: placeholder`);
    failed = true;
    continue;
  }

  console.log(`PASS ${key}`);
}

try {
  const database = new URL(process.env.DATABASE_URL ?? "");

  const host = database.hostname.toLowerCase();

  if (
    !["postgres:", "postgresql:"].includes(database.protocol) ||
    !(host.endsWith(".neon.tech") || host.endsWith(".neon.build")) ||
    !database.username ||
    !database.password ||
    !["require", "verify-ca", "verify-full"].includes(
      database.searchParams.get("sslmode"),
    )
  ) {
    throw new Error("Invalid production database");
  }

  console.log("PASS Neon PostgreSQL configuration");
} catch {
  console.error("FAIL Neon PostgreSQL configuration");
  failed = true;
}

try {
  const url = new URL(process.env.BETTER_AUTH_URL ?? "");

  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid production origin");
  }

  console.log("PASS HTTPS authentication origin");
} catch {
  console.error("FAIL HTTPS authentication origin");
  failed = true;
}

if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32) {
  console.error("FAIL Authentication secret strength");
  failed = true;
}

const models = {
  CLOUDFLARE_IMAGE_MODEL: "@cf/black-forest-labs/flux-1-schnell",

  CLOUDFLARE_IMAGE_EDIT_MODEL: "@cf/black-forest-labs/flux-2-klein-4b",
};

for (const [key, expected] of Object.entries(models)) {
  if (process.env[key] !== expected) {
    console.error(`FAIL ${key}: unexpected model`);
    failed = true;
  }
}

if (failed) {
  console.error("\nProduction environment validation failed.");
  process.exitCode = 1;
} else {
  console.log("\nProduction environment structure passed.");
}
