/**
 * Milicsi AI V1
 * Central AI request limits.
 *
 * Limits are per authenticated user.
 * Each operation uses a UTC hourly window.
 */

export const AI_LIMITS = {
  chat: {
    requests: 20,
    windowSeconds: 3600,
  },

  "image-generate": {
    requests: 5,
    windowSeconds: 3600,
  },

  "image-edit": {
    requests: 5,
    windowSeconds: 3600,
  },
} as const;

export type AiOperation = keyof typeof AI_LIMITS;

export function getAiLimit(operation: AiOperation) {
  return AI_LIMITS[operation];
}
