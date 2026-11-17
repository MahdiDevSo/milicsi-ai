import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";

import { user } from "./auth-schema";

// Store image metadata, not the actual image bytes.
export const generatedImages = pgTable(
  "generated_images",
  {
    id: text("id").primaryKey(),

    userId: text("user_id")
      .notNull()
      .references(() => user.id, {
        onDelete: "cascade",
      }),

    prompt: text("prompt").notNull(),

    model: text("model").notNull(),

    pathname: text("pathname").notNull(),

    mimeType: text("mime_type").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("generated_images_user_created_idx").on(
      table.userId,
      table.createdAt,
    ),
  ],
);
