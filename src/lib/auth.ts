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

// Validate the canonical application URL.
const baseURL = process.env.BETTER_AUTH_URL;

if (!baseURL) {
  throw new Error("BETTER_AUTH_URL is required.");
}

export const auth = betterAuth({
  // Existing PostgreSQL database adapter.
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // Canonical application URL.
  baseURL,

  // Allow authentication requests from the trusted application.
  trustedOrigins: [new URL(baseURL).origin],

  // Production cookie security.
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },

  // Preserve email/password authentication.
  emailAndPassword: {
    enabled: true,
  },

  // Google OAuth.
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    },
  },

  // Require explicit account linking.
  account: {
    accountLinking: {
      disableImplicitLinking: true,

      // Copy Google profile information when
      // an account is explicitly linked.
      updateUserInfoOnLink: true,
    },
  },

  // Preserve account deletion safeguards.
  user: {
    deleteUser: {
      enabled: false,
    },
  },
});
