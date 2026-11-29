import { get } from "@vercel/blob";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { getImage } from "@/features/images/server/repository";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  try {
    // Verify authentication.
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return new Response("Not found", { status: 404 });
    }

    // Verify image ownership.
    const image = await getImage(id, session.user.id);

    if (!image) {
      return new Response("Not found", { status: 404 });
    }

    // Read the private image file.
    const result = await get(image.pathname, {
      access: "private",
    });

    if (!result || result.statusCode !== 200) {
      return new Response("Not found", { status: 404 });
    }

    const download = new URL(request.url).searchParams.get("download") === "1";

    const extension =
      image.mimeType === "image/jpeg"
        ? "jpg"
        : image.mimeType === "image/webp"
          ? "webp"
          : "png";

    return new Response(result.stream, {
      headers: {
        "Content-Type": image.mimeType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": download
          ? `attachment; filename="milicsi-${id}.${extension}"`
          : "inline",
      },
    });
  } catch {
    return new Response("Unable to load image", {
      status: 500,
    });
  }
}
