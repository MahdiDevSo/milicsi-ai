import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./auth-schema";

/**
 * One preferences record per Better Auth user.
 *
 * User deletion cascades to the preferences record.
 */
export const userPreferences = pgTable("user_preferences", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, {
      onDelete: "cascade",
    }),

  theme: text("theme")
    .$type<"light" | "dark" | "system">()
    .notNull()
    .default("system"),

  defaultInstructions: text("default_instructions").notNull().default(""),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});
