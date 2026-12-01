import type { Metadata } from "next";
import Link from "next/link";

import { LegalPageLayout } from "@/components/marketing/legal-page-layout";
import { MARKETING } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn about privacy and data handling at Milicsi AI.",
  robots: {
    index: false,
    follow: false,
  },
};

const sections = [
  {
    id: "information",
    title: "1. Information We Process",
    paragraphs: [
      "Milicsi AI supports account registration, conversations, image generation and image editing. These features involve processing information submitted through the application.",
      "Depending on the feature, this may include account details, conversation messages, prompts, uploaded images and generated content.",
    ],
  },
  {
    id: "purpose",
    title: "2. How Information Is Used",
    paragraphs: [
      "Account information supports authentication and account management.",
      "Messages, prompts and uploaded images are processed to provide the AI features requested by users.",
      "The final policy must also describe any analytics, error monitoring, security logging or other processing enabled in production.",
    ],
  },
  {
    id: "providers",
    title: "3. Service Providers",
    paragraphs: [
      "Milicsi AI relies on external infrastructure and AI services to deliver its features.",
      "Before publication, this section must identify or appropriately describe the relevant authentication, database, AI processing, storage and hosting providers, including the information shared with them.",
    ],
  },
  {
    id: "storage",
    title: "4. Data Storage and Retention",
    paragraphs: [
      "The application includes features for storing conversation history and image-related records.",
      "The final policy must specify retention periods, deletion behavior, backup handling and any limits affecting a user's ability to remove stored information.",
    ],
  },
  {
    id: "security",
    title: "5. Data Security",
    paragraphs: [
      "Milicsi AI's production security measures and applicable limitations must be accurately described in the final policy.",
      "Users should protect their account credentials and contact support if they suspect unauthorized access.",
    ],
  },
  {
    id: "choices",
    title: "6. Your Privacy Choices",
    paragraphs: [
      "The final policy must explain the account, access, correction and deletion options actually available to users.",
      "Requests concerning personal information can be directed to the contact address below. Applicable rights and response procedures depend on the relevant law and operating arrangements.",
    ],
  },
  {
    id: "updates",
    title: "7. Policy Updates",
    paragraphs: [
      "Changes to the privacy policy should be reflected in an updated version and communicated where appropriate.",
    ],
  },
] as const;

/**
 * Milicsi AI Privacy Policy.
 *
 * Draft structure pending verification against
 * actual production data processing.
 */
export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      description="Information about privacy and data handling at Milicsi AI."
    >
      <div
        role="note"
        className="rounded-lg border border-border bg-surface px-5 py-4 text-sm leading-6 text-muted-foreground"
      >
        Draft for review. This policy must be verified against actual production
        data handling before publication.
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
          aria-labelledby="privacy-contact"
          className="border-t border-border pt-8"
        >
          <h2
            id="privacy-contact"
            className="text-lg font-semibold text-foreground"
          >
            8. Privacy Contact
          </h2>

          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            For privacy-related questions, contact{" "}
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
