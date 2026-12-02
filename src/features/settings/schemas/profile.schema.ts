import { z } from "zod";

/**
 * User profile validation.
 *
 * Email is read-only in Sprint 6.A.
 */
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),
});

export type ProfileInput = z.infer<typeof profileSchema>;
