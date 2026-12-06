import "server-only";

import { sql } from "drizzle-orm";

import { db } from "@/db";

import { getAiLimit, type AiOperation } from "./ai-limits";

export interface AiRateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

/**
 * PostgreSQL query result.
 *
 * PostgreSQL BIGINT values may be returned
 * as strings by the node-postgres driver.
 */
interface RateLimitRow {
  request_count: number | string | null;
  reset_ms: number | string;
}

/**
 * Atomically consumes one AI request.
 *
 * Uses the application's existing Drizzle
 * database connection.
 *
 * A PostgreSQL transaction guarantees that
 * concurrent requests cannot exceed the
 * configured limit for the same counter.
 */
export async function checkAiRateLimit(
  userId: string,
  operation: AiOperation,
): Promise<AiRateLimitResult> {
  if (!userId.trim()) {
    throw new Error("User ID is required");
  }

  const config = getAiLimit(operation);

  const result = await db.execute(sql`
    WITH attempt AS (
      INSERT INTO ai_rate_limits (
        user_id,
        operation,
        window_start,
        request_count
      )
      VALUES (
        ${userId},
        ${operation},
        DATE_TRUNC('hour', NOW()),
        1
      )

      ON CONFLICT (
        user_id,
        operation,
        window_start
      )

      DO UPDATE SET
        request_count =
          ai_rate_limits.request_count + 1

      WHERE
        ai_rate_limits.request_count
          < ${config.requests}

      RETURNING request_count
    )

    SELECT
      (
        SELECT request_count
        FROM attempt
      ) AS request_count,

      (
        EXTRACT(
          EPOCH FROM (
            DATE_TRUNC('hour', NOW())
            + INTERVAL '1 hour'
          )
        ) * 1000
      )::BIGINT AS reset_ms
  `);

  const record = result.rows[0] as unknown as RateLimitRow | undefined;

  if (!record) {
    throw new Error("Rate limit query returned no row");
  }

  const resetAt = Number(record.reset_ms);

  if (!Number.isFinite(resetAt) || resetAt <= 0) {
    throw new Error("Invalid rate limit reset time");
  }

  // NULL means the user's limit was reached.
  if (record.request_count === null) {
    return {
      allowed: false,
      limit: config.requests,
      remaining: 0,
      resetAt,
    };
  }

  const count = Number(record.request_count);

  if (!Number.isInteger(count) || count < 1 || count > config.requests) {
    throw new Error("Invalid AI request count");
  }

  return {
    allowed: true,
    limit: config.requests,
    remaining: Math.max(0, config.requests - count),
    resetAt,
  };
}
