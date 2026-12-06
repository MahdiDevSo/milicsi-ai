import "server-only";

import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

import { checkAiRateLimit } from "./ai-rate-limit";

import type { AiOperation } from "./ai-limits";

type AiGuardResult =
  | {
      userId: string;
      error: null;
    }
  | {
      userId: null;
      error: NextResponse;
    };

/**
 * Shared authentication and rate-limit guard.
 *
 * Uses the existing Better Auth session.
 * Never accepts a user ID from the request body.
 */
export async function guardAiRequest(
  request: Request,
  operation: AiOperation,
): Promise<AiGuardResult> {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return {
      userId: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  try {
    const result = await checkAiRateLimit(session.user.id, operation);

    if (!result.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil((result.resetAt - Date.now()) / 1000),
      );

      return {
        userId: null,
        error: NextResponse.json(
          {
            error: "AI request limit exceeded",
            retryAfter,
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(retryAfter),
            },
          },
        ),
      };
    }

    return {
      userId: session.user.id,
      error: null,
    };
  } catch (error) {
    // Log diagnostic metadata server-side only.
    // Never log credentials or connection URLs.
    const details =
      typeof error === "object" && error !== null
        ? (error as {
            name?: string;
            code?: string;
          })
        : null;

    console.error("AI security guard failed", {
      name: details?.name ?? "UnknownError",
      code: details?.code ?? "UNKNOWN",
    });

    return {
      userId: null,
      error: NextResponse.json(
        {
          error: "AI service temporarily unavailable",
        },
        { status: 503 },
      ),
    };
  }
}
