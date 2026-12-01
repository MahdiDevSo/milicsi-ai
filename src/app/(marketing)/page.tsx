import type { Metadata } from "next";

import { HeroSection } from "@/components/marketing/hero-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { CTASection } from "@/components/marketing/cta-section";

import { getMarketingSession } from "@/features/auth/server/marketing-session";

import { BRAND } from "@/lib/brand";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),

  title: {
    absolute: BRAND.name,
  },

  description: BRAND.description,

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: BRAND.name,
    description: BRAND.description,
    type: "website",
    siteName: BRAND.name,
    url: "/",
  },

  twitter: {
    card: "summary_large_image",
    title: BRAND.name,
    description: BRAND.description,
  },
};

/**
 * Official public homepage.
 *
 * Uses real Better Auth session state
 * and reusable marketing sections.
 */
export default async function HomePage() {
  const session = await getMarketingSession();
  const isAuthenticated = Boolean(session);

  return (
    <>
      <HeroSection isAuthenticated={isAuthenticated} />

      <FeaturesSection />

      <ProductShowcase />

      <HowItWorks />

      <CTASection isAuthenticated={isAuthenticated} />
    </>
  );
}
