import { get } from "@vercel/blob";

import { auth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isOwnedPrivateAvatar(imageUrl: string, userId: string): boolean {
  try {
    const url = new URL(imageUrl);

    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".private.blob.vercel-storage.com") &&
      url.pathname.startsWith(`/avatars/${encodeURIComponent(userId)}/`)
    );
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
    query: {
      disableCookieCache: true,
    },
  });

  if (!session) {
    return new Response("Unauthorized", {
      status: 401,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  }

  const imageUrl = session.user.image;

  if (!imageUrl || !isOwnedPrivateAvatar(imageUrl, session.user.id)) {
    return new Response("Image not found", {
      status: 404,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  }

  try {
    const result = await get(imageUrl, {
      access: "private",
    });

    if (result?.statusCode !== 200 || !result.stream) {
      return new Response("Image not found", {
        status: 404,
        headers: {
          "Cache-Control": "private, no-store",
        },
      });
    }

    return new Response(result.stream, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    console.error("Unable to retrieve private profile photo.");

    return new Response("Unable to load image", {
      status: 500,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  }
}
