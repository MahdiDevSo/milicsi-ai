/**
 * Canonical public URL for Milicsi AI.
 *
 * Local builds may use localhost.
 * Vercel production deployments require HTTPS.
 */
export function getSiteUrl(): URL {
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

  const url = new URL(origin);

  const isProductionDeployment = process.env.VERCEL_ENV === "production";

  if (
    isProductionDeployment &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1")
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be configured for production.");
  }

  if (isProductionDeployment && url.protocol !== "https:") {
    throw new Error("Production URL must use HTTPS.");
  }

  return url;
}
