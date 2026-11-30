import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { imageEdits } from "@/db/image-edit-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Read the persisted state of one owned image edit.
 *
 * Used to reconcile an uncertain client response.
 */
export async function GET(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;

  if (!z.string().uuid().safeParse(id).success) {
    return Response.json({ error: "Invalid edit ID." }, { status: 400 });
  }

  const [edit] = await db
    .select({
      id: imageEdits.id,
      status: imageEdits.status,
      sourceImageId: imageEdits.sourceImageId,
      outputImageId: imageEdits.outputImageId,
    })
    .from(imageEdits)
    .where(and(eq(imageEdits.id, id), eq(imageEdits.userId, session.user.id)))
    .limit(1);

  if (!edit) {
    return Response.json({ error: "Edit not found." }, { status: 404 });
  }

  return Response.json(
    {
      id: edit.id,
      status: edit.status,
      sourceImageId: edit.sourceImageId,
      outputImageId: edit.outputImageId,
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
