import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { db } from "../db";
import * as schema from "../db/auth-schema";

// Validate server-only OAuth configuration.
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!googleClientId || !googleClientSecret) {
  throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required.");
}

export const auth = betterAuth({
  // Existing PostgreSQL database adapter
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // Set the canonical application URL.
  baseURL: process.env.BETTER_AUTH_URL,

  // Keep existing email/password authentication.
  emailAndPassword: {
    enabled: true,
  },

  // Add Google OAuth.
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    },
  },

  // Require users to explicitly link another provider
  // when an account already exists with the same email.
  account: {
    accountLinking: {
      disableImplicitLinking: true,
    },
  },

  // Account deletion remains disabled until
  // domain data-cleanup safeguards are implemented.
  user: {
    deleteUser: {
      enabled: false,
    },
  },
});
