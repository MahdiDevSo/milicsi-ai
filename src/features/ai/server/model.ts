import { createOpenRouter } from "@openrouter/ai-sdk-provider";

// Create a server-side OpenRouter model.
// Never import this module into a Client Component.
export function getChatModel() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing.");
  }

  const openrouter = createOpenRouter({
    apiKey,
  });

  // Model selection stays in environment configuration.
  const modelId = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

  return openrouter(modelId);
}
