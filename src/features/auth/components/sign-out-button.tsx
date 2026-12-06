"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface SignOutButtonProps {
  appearance?: "button" | "menu";
}

export function SignOutButton({ appearance = "button" }: SignOutButtonProps) {
  const router = useRouter();

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  // Invalidate the current authentication session.
  async function handleSignOut() {
    if (isPending) return;

    setIsPending(true);
    setError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError("Unable to sign out. Please try again.");
        return;
      }

      // Return to the public landing page.
      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  if (appearance === "menu") {
    return (
      <div className="w-full">
        <button
          type="button"
          disabled={isPending}
          onClick={handleSignOut}
          aria-label="Sign out"
          className="
            flex min-h-10 w-full items-center
            gap-3 rounded-md px-3 text-left
            text-sm font-medium text-foreground
            transition-colors duration-150
            hover:bg-surface-muted
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-ring
            disabled:pointer-events-none
            disabled:opacity-50
          "
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />

          <span>{isPending ? "Signing out..." : "Sign Out"}</span>
        </button>

        {error && (
          <p role="alert" className="px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={handleSignOut}
        aria-label="Sign out"
        className="gap-2"
      >
        <LogOut className="size-4" aria-hidden="true" />

        <span className="hidden sm:inline">
          {isPending ? "Signing out..." : "Sign out"}
        </span>
      </Button>
    </div>
  );
}
