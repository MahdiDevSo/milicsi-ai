import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

/**
 * Require an authenticated Better Auth session.
 *
 * Never trust a user ID supplied by the browser.
 */
export async function requireSettingsSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: {
      disableCookieCache: true,
    },
  });

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}
