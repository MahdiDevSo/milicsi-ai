import { describe, expect, it } from "vitest";

import { AI_LIMITS, getAiLimit } from "./ai-limits";

describe("Milicsi AI request limits", () => {
  it("defines all three AI operations", () => {
    expect(Object.keys(AI_LIMITS)).toEqual([
      "chat",
      "image-generate",
      "image-edit",
    ]);
  });

  it("limits chat to 20 requests per hour", () => {
    expect(getAiLimit("chat")).toEqual({
      requests: 20,
      windowSeconds: 3600,
    });
  });

  it("limits image generation", () => {
    expect(getAiLimit("image-generate").requests).toBe(5);
  });

  it("limits image editing", () => {
    expect(getAiLimit("image-edit").requests).toBe(5);
  });

  it("requires positive request limits", () => {
    for (const config of Object.values(AI_LIMITS)) {
      expect(config.requests).toBeGreaterThan(0);
      expect(config.windowSeconds).toBe(3600);
    }
  });
});
