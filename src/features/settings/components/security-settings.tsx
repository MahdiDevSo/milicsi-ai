"use client";

import { useState } from "react";

import { PasswordForm } from "./password-form";
import { ConnectedAccounts } from "./connected-accounts";
import { SessionsList } from "./sessions-list";
import { DeleteAccountPanel } from "./delete-account-panel";

export function SecuritySettings() {
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);

  return (
    <div className="space-y-6">
      <ConnectedAccounts onCredentialStatusChange={setHasPassword} />

      {hasPassword === true && <PasswordForm />}

      {hasPassword === false && (
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-base font-semibold text-foreground">
            Password Security
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your account currently uses a linked sign-in provider. Password
            changes are available for email/password accounts.
          </p>
        </section>
      )}

      <SessionsList />

      <DeleteAccountPanel deletionEnabled={false} />
    </div>
  );
}
