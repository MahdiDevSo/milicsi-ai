
import type { Metadata } from "next";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

import { LegalPageLayout } from "@/components/marketing/legal-page-layout";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Milicsi AI for account support, product questions, and feedback.",
};

const SUPPORT_EMAIL = "milicsi@gmail.com";
const SUPPORT_PHONE = process.env.SUPPORT_PHONE?.trim();

export default function ContactPage() {
  const phone = SUPPORT_PHONE?.replace(/[\s()-]/g, "");

  const validPhone =
    phone && /^\+252\d{8,9}$/.test(phone) ? phone : null;

  return (
    <LegalPageLayout
      title="Contact Us"
      description="Questions, feedback, or account support? Contact the Milicsi AI team."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Email support */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex size-11 items-center justify-center rounded-lg border border-border bg-background">
            <Mail
              className="size-5 text-foreground"
              aria-hidden="true"
            />
          </div>

          <h2 className="mt-6 text-lg font-semibold text-foreground">
            Email Support
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            For account issues, questions, and feedback.
          </p>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="group mt-5 inline-flex min-h-11 max-w-full items-center gap-2 rounded-md text-sm font-medium text-foreground hover:text-brand-green-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:hover:text-brand-green"
          >
            <span className="break-all">
              {SUPPORT_EMAIL}
            </span>

            <ArrowUpRight
              className="size-4 shrink-0"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Somalia phone support */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex size-11 items-center justify-center rounded-lg border border-border bg-background">
            <Phone
              className="size-5 text-foreground"
              aria-hidden="true"
            />
          </div>

          <h2 className="mt-6 text-lg font-semibold text-foreground">
            Phone Support
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Contact us by phone in Somalia.
          </p>

          {validPhone ? (
            <a
              href={`tel:${validPhone}`}
              className="group mt-5 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-foreground hover:text-brand-green-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:hover:text-brand-green"
            >
              {SUPPORT_PHONE}

              <ArrowUpRight
                className="size-4 shrink-0"
                aria-hidden="true"
              />
            </a>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Phone number coming soon.
            </p>
          )}
        </div>
      </div>
    </LegalPageLayout>
  );
}
