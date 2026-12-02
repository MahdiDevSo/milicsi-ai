import { z } from "zod";

export const themeSchema = z.enum(["light", "dark", "system"]);

export const DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH = 2000;

export const aiInstructionsSchema = z
  .string()
  .trim()
  .max(
    DEFAULT_AI_INSTRUCTIONS_MAX_LENGTH,
    "Instructions cannot exceed 2000 characters.",
  );

export const updatePreferencesSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("appearance"),
      theme: themeSchema,
    })
    .strict(),

  z
    .object({
      type: z.literal("ai"),
      defaultInstructions: aiInstructionsSchema,
    })
    .strict(),
]);

export type ThemePreference = z.infer<typeof themeSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;

export interface UserPreferencesData {
  theme: ThemePreference;
  defaultInstructions: string;
}

export const DEFAULT_USER_PREFERENCES: UserPreferencesData = {
  theme: "system",
  defaultInstructions: "",
};
