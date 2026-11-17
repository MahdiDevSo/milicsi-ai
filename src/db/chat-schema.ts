import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import type { UIMessage } from "ai";
import { user } from "./auth-schema";

// Store conversations and their UI messages.
export const conversations = pgTable(
  "conversations",
  {
    id: text("id").primaryKey(),

    // Every conversation belongs to one user.
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    title: text("title").notNull().default("New chat"),

    // Preserve AI SDK UIMessage format.
    messages: jsonb("messages").$type<UIMessage[]>().notNull().default([]),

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
  },
  (table) => [
    index("conversations_user_updated_idx").on(table.userId, table.updatedAt),
  ],
);
