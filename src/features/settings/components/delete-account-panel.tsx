"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { deleteConfirmationSchema } from "../schemas/security.schema";

interface DeleteAccountPanelProps {
  deletionEnabled: boolean;
}

export function DeleteAccountPanel({
  deletionEnabled,
}: DeleteAccountPanelProps) {
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  const isConfirmed = deleteConfirmationSchema.safeParse({
    confirmation,
  }).success;

  return (
    <section
      aria-labelledby="delete-account-heading"
      className="overflow-hidden rounded-2xl border border-destructive/20 bg-surface"
    >
      <div className="space-y-5 p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5">
            <AlertTriangle
              className="size-5 text-destructive"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <h3
              id="delete-account-heading"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Delete Account
            </h3>

            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Permanently deleting your account may remove conversations,
              generated images, edits and other account data.
            </p>
          </div>
        </div>

        {!deletionEnabled && (
          <p
            role="status"
            className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm leading-6 text-muted-foreground"
          >
            Account deletion is not available yet. Data-cleanup safeguards are
            being finalized.
          </p>
        )}

        {deletionEnabled && (
          <div className="space-y-4 border-t border-border pt-5">
            <div className="space-y-2">
              <label
                htmlFor="delete-confirmation"
                className="block text-sm font-medium text-foreground"
              >
                Type DELETE MY ACCOUNT to confirm
              </label>

              <input
                id="delete-confirmation"
                type="text"
                autoComplete="off"
                value={confirmation}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                  setError("");
                }}
                className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <Button
              type="button"
              variant="destructive"
              disabled={!isConfirmed}
              onClick={() => {
                setError(
                  "Account deletion requires the verified deletion workflow.",
                );
              }}
              className="min-h-10 rounded-lg px-5"
            >
              Delete Account
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
