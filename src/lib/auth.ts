import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { db } from "@/db";
import * as schema from "@/db/auth-schema";
// Initialize Better Auth with PostgreSQL.
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // Enable email and password authentication.
  emailAndPassword: {
    enabled: true,
  },
});
