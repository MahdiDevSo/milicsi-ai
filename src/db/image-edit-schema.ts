import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth-schema";
import { generatedImages } from "./image-schema";

// Track the status of an image editing operation.
export const imageEditStatus = pgEnum("image_edit_status", [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);

// Store image editing history and ownership.
export const imageEdits = pgTable(
  "image_edits",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    // User who owns the editing operation.
    userId: text("user_id")
      .notNull()
      .references(() => user.id, {
        onDelete: "cascade",
      }),

    // Prevent duplicate editing requests for the same user.
    requestKey: uuid("request_key"),

    // Original image. Never overwrite it.
    sourceImageId: text("source_image_id")
      .notNull()
      .references(() => generatedImages.id),

    // New edited image, available after completion.
    outputImageId: text("output_image_id").references(
      () => generatedImages.id,
      {
        onDelete: "set null",
      },
    ),

    // User's editing instructions.
    prompt: text("prompt").notNull(),

    // Current editing status.
    status: imageEditStatus("status").default("PENDING").notNull(),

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
    index("image_edits_user_created_idx").on(table.userId, table.createdAt),

    uniqueIndex("image_edits_user_request_key_unique").on(
      table.userId,
      table.requestKey,
    ),
  ],
);
