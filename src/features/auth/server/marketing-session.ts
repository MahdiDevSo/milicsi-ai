import "server-only";

import { cache } from "react";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";

/**
 * Get the current visitor's real Better Auth session.
 *
 * React cache deduplicates this call within a render.
 * It is not a persistent cross-user cache.
 */
export const getMarketingSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),
  });
});
