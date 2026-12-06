import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { userPreferences } from "@/db/user-preferences-schema";

import {
  DEFAULT_USER_PREFERENCES,
  themeSchema,
} from "../schemas/preferences.schema";

import type {
  ThemePreference,
  UserPreferencesData,
} from "../schemas/preferences.schema";

export async function getUserPreferences(
  userId: string,
): Promise<UserPreferencesData> {
  const [record] = await db
    .select({
      theme: userPreferences.theme,
      defaultInstructions: userPreferences.defaultInstructions,
    })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  if (!record) {
    return { ...DEFAULT_USER_PREFERENCES };
  }

  return {
    theme: themeSchema.parse(record.theme),
    defaultInstructions: record.defaultInstructions,
  };
}

export async function updateThemePreference(
  userId: string,
  theme: ThemePreference,
): Promise<void> {
  await db
    .insert(userPreferences)
    .values({
      userId,
      theme,
    })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: {
        theme,
        updatedAt: new Date(),
      },
    });
}

export async function updateAiInstructions(
  userId: string,
  defaultInstructions: string,
): Promise<void> {
  await db
    .insert(userPreferences)
    .values({
      userId,
      defaultInstructions,
    })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: {
        defaultInstructions,
        updatedAt: new Date(),
      },
    });
}
