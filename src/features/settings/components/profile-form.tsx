"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

import { profileSchema } from "../schemas/profile.schema";

interface ProfileFormProps {
  initialName: string;
  email: string;
}

export function ProfileForm({ initialName, email }: ProfileFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [savedName, setSavedName] = useState(initialName);

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasChanges = name.trim() !== savedName;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending || !hasChanges) return;

    setError("");
    setSuccess("");

    const result = profileSchema.safeParse({ name });

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "Invalid profile information.",
      );
      return;
    }

    setIsPending(true);

    try {
      const response = await authClient.updateUser({
        name: result.data.name,
      });

      if (response.error) {
        setError("Unable to update your profile. Please try again.");
        return;
      }

      setName(result.data.name);
      setSavedName(result.data.name);
      setSuccess("Your profile has been updated.");

      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="space-y-2">
        <label
          htmlFor="profile-name"
          className="block text-sm font-medium text-foreground"
        >
          Full name
        </label>

        <input
          id="profile-name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
            setSuccess("");
          }}
          disabled={isPending}
          className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        />

        <p className="text-xs text-muted-foreground">
          This name is displayed in your Milicsi AI account.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="profile-email"
          className="block text-sm font-medium text-foreground"
        >
          Email address
        </label>

        <input
          id="profile-email"
          type="email"
          value={email}
          readOnly
          aria-describedby="profile-email-help"
          className="h-11 w-full rounded-lg border border-input bg-surface-muted px-3 text-sm text-muted-foreground outline-none"
        />

        <p id="profile-email-help" className="text-xs text-muted-foreground">
          Email changes are not available in this sprint.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-foreground">
          {success}
        </p>
      )}

      <div className="flex justify-end border-t border-border pt-5">
        <Button
          type="submit"
          disabled={isPending || !hasChanges}
          className="min-h-10"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
