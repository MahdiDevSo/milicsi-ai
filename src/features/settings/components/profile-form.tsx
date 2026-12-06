"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

import { ProfilePhotoControl } from "./profile-photo-control";
import { profileSchema } from "../schemas/profile.schema";

interface ProfileFormProps {
  initialName: string;
  email: string;
  initialImage?: string | null;
}

export function ProfileForm({
  initialName,
  email,
  initialImage = null,
}: ProfileFormProps) {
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
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="space-y-6 p-5 sm:p-7">
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            Personal information
          </h3>

          <p className="text-sm leading-6 text-muted-foreground">
            Update the information associated with your account.
          </p>
        </div>

        {/* Profile photo management */}
        <ProfilePhotoControl name={name} image={initialImage} />

        <div className="grid gap-6">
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
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="text-xs leading-5 text-muted-foreground">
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
              className="h-11 w-full cursor-default rounded-lg border border-border bg-surface-muted px-3.5 text-sm text-muted-foreground outline-none"
            />

            <p
              id="profile-email-help"
              className="text-xs leading-5 text-muted-foreground"
            >
              Email changes are not available in this sprint.
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg border border-brand-green/25 bg-brand-green/10 px-3.5 py-3 text-sm text-foreground"
          >
            {success}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-border bg-surface-muted/40 px-5 py-4 sm:px-7">
        <Button
          type="submit"
          disabled={isPending || !hasChanges}
          className="min-h-10 min-w-32 rounded-lg px-5 font-medium"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
