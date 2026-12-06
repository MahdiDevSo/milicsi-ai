import { mkdir, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";

import sharp from "sharp";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const cloudflareToken = process.env.CLOUDFLARE_API_TOKEN;
const openRouterKey = process.env.OPENROUTER_API_KEY;

const generationModel = process.env.CLOUDFLARE_IMAGE_MODEL;
const editingModel = process.env.CLOUDFLARE_IMAGE_EDIT_MODEL;

const chatModel = "openrouter/free";

const OUTPUT_DIRECTORY = "test-results/ai-providers";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_RESPONSE_BYTES = 20 * 1024 * 1024;

const results = [];

if (
  !accountId ||
  !/^[a-f0-9]{32}$/i.test(accountId) ||
  !cloudflareToken ||
  !openRouterKey ||
  generationModel !== "@cf/black-forest-labs/flux-1-schnell" ||
  editingModel !== "@cf/black-forest-labs/flux-2-klein-4b"
) {
  throw new Error("Invalid AI provider configuration.");
}

await mkdir(OUTPUT_DIRECTORY, { recursive: true });

function cloudflareEndpoint(model) {
  return (
    `https://api.cloudflare.com/client/v4/accounts/` +
    `${accountId}/ai/run/${model}`
  );
}

/**
 * Read provider responses within a bounded memory budget.
 */
async function readResponse(response, maxBytes) {
  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("Empty response.");
  }

  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("Response too large.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, total);
}

/**
 * Decode and verify a generated image.
 */
async function readImage(response) {
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Provider HTTP ${response.status}`);
  }

  const contentType = response.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  let bytes;

  if (contentType === "application/json") {
    const raw = await readResponse(response, MAX_RESPONSE_BYTES);

    const data = JSON.parse(raw.toString("utf8"));
    const encoded = data.result?.image;

    if (
      data.success !== true ||
      typeof encoded !== "string" ||
      encoded.length === 0 ||
      encoded.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 ||
      encoded.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)
    ) {
      throw new Error("Invalid image response.");
    }

    bytes = Buffer.from(encoded, "base64");
  } else if (["image/png", "image/jpeg", "image/webp"].includes(contentType)) {
    bytes = await readResponse(response, MAX_IMAGE_BYTES);
  } else {
    await response.body?.cancel();
    throw new Error("Unsupported response format.");
  }

  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    throw new Error("Invalid image size.");
  }

  // Decode the image to verify that it is usable.
  return sharp(bytes, {
    limitInputPixels: 40_000_000,
    failOn: "error",
  })
    .jpeg({ quality: 90 })
    .toBuffer();
}

/**
 * Measure a provider operation.
 */
async function runTest(name, model, operation) {
  const start = performance.now();

  console.log(`\nTesting: ${name}`);

  try {
    const result = await operation();

    results.push({
      feature: name,
      model,
      status: "PASS",
      seconds: ((performance.now() - start) / 1000).toFixed(2),
      http: result.http,
      output: result.output,
    });

    return result;
  } catch {
    results.push({
      feature: name,
      model,
      status: "FAIL",
      seconds: ((performance.now() - start) / 1000).toFixed(2),
      http: "-",
      output: "-",
    });

    return null;
  }
}

// 1. OpenRouter text generation.
await runTest("AI Chat", chatModel, async () => {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: chatModel,
        messages: [
          {
            role: "user",
            content: "Explain AI agents in three concise sentences.",
          },
        ],
        max_tokens: 500,
      }),
      signal: AbortSignal.timeout(90_000),
      redirect: "error",
    },
  );

  if (!response.ok) {
    console.error("Chat HTTP status:", response.status);
    await response.body?.cancel();

    throw new Error("Chat provider failed.");
  }

  const raw = await readResponse(response, 1024 * 1024);
  const data = JSON.parse(raw.toString("utf8"));

  const text = data.choices?.[0]?.message?.content;

  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Empty text response.");
  }

  await writeFile(`${OUTPUT_DIRECTORY}/chat.txt`, text);

  console.log("Actual chat model:", data.model);

  return {
    http: response.status,
    output: `${text.length} characters`,
  };
});

// 2. Cloudflare image generation.
const generated = await runTest(
  "Image Generation",
  generationModel,
  async () => {
    const response = await fetch(cloudflareEndpoint(generationModel), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cloudflareToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt:
          "Create a premium commercial photograph of a black wristwatch on a dark navy background with professional studio lighting and realistic details.",
        steps: 4,
      }),
      signal: AbortSignal.timeout(90_000),
      redirect: "error",
    });

    console.log("Generation HTTP status:", response.status);

    const bytes = await readImage(response);

    await writeFile(`${OUTPUT_DIRECTORY}/generated.jpg`, bytes);

    return {
      http: response.status,
      output: `${Math.round(bytes.length / 1024)} KiB`,
      bytes,
    };
  },
);

// 3. Cloudflare image editing.
if (generated) {
  await runTest("Image Editing", editingModel, async () => {
    const reference = await sharp(generated.bytes, {
      limitInputPixels: 40_000_000,
    })
      .resize({
        width: 511,
        height: 511,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 90 })
      .toBuffer();

    const form = new FormData();

    form.append(
      "prompt",
      "Replace the dark navy background with a luxurious white marble surface while preserving the original wristwatch design, logo, and proportions.",
    );

    form.append("width", "1024");
    form.append("height", "1024");

    form.append(
      "input_image_0",
      new Blob([Uint8Array.from(reference)], {
        type: "image/jpeg",
      }),
      "reference.jpg",
    );

    const response = await fetch(cloudflareEndpoint(editingModel), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cloudflareToken}`,
      },
      body: form,
      signal: AbortSignal.timeout(120_000),
      redirect: "error",
    });

    console.log("Editing HTTP status:", response.status);

    const bytes = await readImage(response);

    await writeFile(`${OUTPUT_DIRECTORY}/edited.jpg`, bytes);

    return {
      http: response.status,
      output: `${Math.round(bytes.length / 1024)} KiB`,
    };
  });
} else {
  results.push({
    feature: "Image Editing",
    model: editingModel,
    status: "SKIPPED",
    seconds: "-",
    http: "-",
    output: "Generation failed",
  });
}

// 4. Final provider report.
console.log("\nMILICSI AI PROVIDER TEST REPORT");

console.table(results);

await writeFile(
  `${OUTPUT_DIRECTORY}/report.json`,
  JSON.stringify(results, null, 2),
);

if (results.some((result) => result.status !== "PASS")) {
  process.exitCode = 1;
}
