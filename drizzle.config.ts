import "dotenv/config";

import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

export default defineConfig({
  dialect: "postgresql",

  // Authentication and chat database schemas
  schema: [
    "./src/db/auth-schema.ts",
    "./src/db/chat-schema.ts",
    "./src/db/image-schema.ts",
    "./src/db/image-edit-schema.ts",
    "./src/db/user-preferences-schema.ts"
  ],

  // Version-controlled SQL migrations
  out: "./drizzle",

  // PostgreSQL database connection
  dbCredentials: {
    url: databaseUrl,
  },
});
