"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";

import { PasswordForm } from "./password-form";
import { ConnectedAccounts } from "./connected-accounts";
import { SessionsList } from "./sessions-list";
import { DeleteAccountPanel } from "./delete-account-panel";

export function SecuritySettings() {
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);

  return (
    <div className="space-y-7 sm:space-y-8">
      <ConnectedAccounts onCredentialStatusChange={setHasPassword} />

      {hasPassword === true && <PasswordForm />}

      {hasPassword === false && (
        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Password Security
              </h3>

              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                Your account currently uses a linked sign-in provider. Password
                changes are available for email/password accounts.
              </p>
            </div>
          </div>
        </section>
      )}

      <SessionsList />

      <DeleteAccountPanel deletionEnabled={false} />
    </div>
  );
}
