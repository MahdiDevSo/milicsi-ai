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
      className="space-y-5 rounded-xl border border-destructive/30 bg-surface p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-destructive"
          aria-hidden="true"
        />

        <div>
          <h3
            id="delete-account-heading"
            className="text-base font-semibold text-foreground"
          >
            Delete Account
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Permanently deleting your account may remove conversations,
            generated images, edits and other account data.
          </p>
        </div>
      </div>

      {!deletionEnabled && (
        <p role="status" className="text-sm leading-6 text-muted-foreground">
          Account deletion is not available yet. Data-cleanup safeguards are
          being finalized.
        </p>
      )}

      {deletionEnabled && (
        <div className="space-y-3">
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
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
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
          >
            Delete Account
          </Button>
        </div>
      )}
    </section>
  );
}
