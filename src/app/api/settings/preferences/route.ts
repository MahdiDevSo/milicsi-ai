import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { auth } from "@/lib/auth";

import {
  updateAiInstructions,
  updateThemePreference,
} from "@/features/settings/services/user-preferences.server";

import { updatePreferencesSchema } from "@/features/settings/schemas/preferences.schema";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 4096;

export async function PATCH(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Require a same-origin browser request.
  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return NextResponse.json(
      { error: "Expected JSON content." },
      { status: 415 },
    );
  }

  try {
    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 },
      );
    }

    const body: unknown = JSON.parse(rawBody);

    const result = updatePreferencesSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid preferences." },
        { status: 400 },
      );
    }

    if (result.data.type === "appearance") {
      await updateThemePreference(session.user.id, result.data.theme);
    } else {
      await updateAiInstructions(
        session.user.id,
        result.data.defaultInstructions,
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    console.error("Failed to update user preferences.");

    return NextResponse.json(
      { error: "Unable to save preferences." },
      { status: 500 },
    );
  }
}
