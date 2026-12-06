import "dotenv/config";

import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

export default defineConfig({
  dialect: "postgresql",

  // All version-controlled database schemas.
  schema: [
    "./src/db/auth-schema.ts",
    "./src/db/chat-schema.ts",
    "./src/db/image-schema.ts",
    "./src/db/image-edit-schema.ts",
    "./src/db/user-preferences-schema.ts",

    // Phase 9.1: PostgreSQL AI request limits.
    "./src/db/ai-rate-limit-schema.ts",
  ],

  // Existing migration directory.
  out: "./drizzle",

  dbCredentials: {
    url: databaseUrl,
  },
});
