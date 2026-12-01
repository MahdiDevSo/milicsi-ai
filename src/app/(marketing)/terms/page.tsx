
import type { Metadata } from "next";
import Link from "next/link";

import { LegalPageLayout } from "@/components/marketing/legal-page-layout";
import { MARKETING } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the terms and conditions for using Milicsi AI services.",
  robots: {
    index: false,
    follow: false,
  },
};

const sections = [
  {
    id: "accounts",
    title: "1. Accounts and Registration",
    paragraphs: [
      "Milicsi AI provides access to AI chat, image generation and image editing tools. You must provide accurate account information and keep your login credentials secure.",
      "You are responsible for activity performed through your account. Contact us if you believe your account has been accessed without authorization.",
    ],
  },
  {
    id: "acceptable-use",
    title: "2. Acceptable Use",
    paragraphs: [
      "You must use Milicsi AI lawfully and respect the rights and privacy of others.",
      "You must not use the service to distribute malicious software, impersonate others, violate intellectual property rights or attempt unauthorized access to our systems.",
    ],
  },
  {
    id: "ai-content",
    title: "3. AI-Generated Content",
    paragraphs: [
      "Milicsi AI uses artificial intelligence models to generate text and images and to edit images based on user instructions.",
      "AI-generated results may contain errors or inaccuracies. You should review outputs before relying on, sharing or publishing them.",
      "You are responsible for ensuring that content you submit and your intended use of generated outputs comply with applicable laws and third-party rights.",
    ],
  },
  {
    id: "availability",
    title: "4. Service Availability",
    paragraphs: [
      "Milicsi AI may experience temporary interruptions caused by maintenance, infrastructure issues or external AI providers.",
      "Any usage limits, paid plans, support commitments or service guarantees must be separately documented before they are offered to customers.",
    ],
  },
  {
    id: "account-management",
    title: "5. Account Management",
    paragraphs: [
      "Users should be able to understand the available account settings, security controls and applicable account restrictions.",
      "Account suspension, termination and deletion conditions must be finalized and disclosed before these terms are published.",
    ],
  },
  {
    id: "changes",
    title: "6. Changes to These Terms",
    paragraphs: [
      "Changes to these terms should be communicated through the website or another appropriate channel, with an updated effective date.",
    ],
  },
] as const;

/**
 * Milicsi AI Terms of Service.
 *
 * Draft copy pending legal and operational review.
 */
export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      description="Rules and responsibilities for using Milicsi AI."
    >
      <div
        role="note"
        className="rounded-lg border border-border bg-surface px-5 py-4 text-sm leading-6 text-muted-foreground"
      >
        Draft for review. These terms have not yet been
        approved for public release.
      </div>

      <div className="space-y-10">
        {sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="space-y-3"
          >
            <h2
              id={section.id}
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {section.title}
            </h2>

            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-7 text-muted-foreground sm:text-base"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section
          aria-labelledby="terms-contact"
          className="border-t border-border pt-8"
        >
          <h2
            id="terms-contact"
            className="text-lg font-semibold text-foreground"
          >
            7. Contact
          </h2>

          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            For questions about these terms, contact{" "}
            <a
              href="mailto:milicsi@gmail.com"
              className="font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              milicsi@gmail.com
            </a>
            .
          </p>

          <Link
            href={MARKETING.routes.contact}
            className="mt-4 inline-flex min-h-10 items-center text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Contact Support
          </Link>
        </section>
      </div>
    </LegalPageLayout>
  );
}
