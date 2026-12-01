import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();

  return [
    {
      url: new URL("/", site).toString(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: new URL("/contact", site).toString(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
