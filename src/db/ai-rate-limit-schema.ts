import { sql } from "drizzle-orm";

import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Milicsi AI V1
 *
 * PostgreSQL-backed AI request counters.
 *
 * One record per user, operation and UTC hour.
 * PostgreSQL handles concurrent increments.
 */
export const aiRateLimits = pgTable(
  "ai_rate_limits",
  {
    userId: text("user_id").notNull(),

    operation: text("operation").notNull(),

    windowStart: timestamp("window_start", {
      withTimezone: true,
    }).notNull(),

    requestCount: integer("request_count").notNull().default(0),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "ai_rate_limits_pk",
      columns: [table.userId, table.operation, table.windowStart],
    }),

    index("ai_rate_limits_window_idx").on(table.windowStart),

    check("ai_rate_limits_count_positive", sql`${table.requestCount} >= 0`),

    check(
      "ai_rate_limits_operation_valid",
      sql`${table.operation} IN (
        'chat',
        'image-generate',
        'image-edit'
      )`,
    ),
  ],
);
