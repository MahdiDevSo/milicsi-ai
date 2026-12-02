"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Unlink2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface ConnectedAccount {
  id: string;
  providerId: string;
}

interface ConnectedAccountsProps {
  onCredentialStatusChange?: (hasPassword: boolean) => void;
}

export function ConnectedAccounts({
  onCredentialStatusChange,
}: ConnectedAccountsProps) {
  const router = useRouter();

  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAccounts = useCallback(() => {
    return authClient
      .listAccounts()
      .then((result) => {
        if (result.error || !result.data) {
          throw new Error("Unable to load accounts.");
        }

        const linked = result.data.map((account) => ({
          id: account.id,
          providerId: account.providerId,
        }));

        setAccounts(linked);

        onCredentialStatusChange?.(
          linked.some((account) => account.providerId === "credential"),
        );
      })
      .catch(() => {
        setError("Unable to load connected accounts.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [onCredentialStatusChange]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  async function handleLinkGoogle() {
    if (isPending) return;

    setIsPending(true);
    setError("");
    setSuccess("");

    try {
      const result = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/settings/security",
      });

      if (result.error) {
        setError("Unable to connect Google account.");
        setIsPending(false);
      }
      // Successful OAuth linking may navigate away.
    } catch {
      setError("Unable to connect Google account.");
      setIsPending(false);
    }
  }

  async function handleUnlink(account: ConnectedAccount) {
    if (isPending || accounts.length <= 1) return;

    if (!window.confirm("Disconnect this sign-in method?")) {
      return;
    }

    setIsPending(true);
    setError("");
    setSuccess("");

    try {
      const result = await authClient.unlinkAccount({
        accountId: account.id,
      });

      if (result.error) {
        throw new Error("Unable to disconnect account.");
      }

      setSuccess("Account disconnected.");

      setIsLoading(true);
      await loadAccounts();

      router.refresh();
    } catch {
      setError("Unable to disconnect this account.");
    } finally {
      setIsPending(false);
    }
  }

  const hasGoogle = accounts.some((account) => account.providerId === "google");

  return (
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <header>
        <h3 className="text-base font-semibold text-foreground">
          Connected Accounts
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Manage the sign-in methods associated with your account.
        </p>
      </header>

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading connected accounts...
        </p>
      ) : (
        <div className="divide-y divide-border">
          {accounts.map((account) => {
            const label =
              account.providerId === "credential"
                ? "Email & Password"
                : account.providerId === "google"
                  ? "Google"
                  : account.providerId;

            const canUnlink =
              accounts.length > 1 && account.providerId !== "credential";

            return (
              <div
                key={account.id}
                className="flex items-center justify-between gap-3 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Link2
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {label}
                    </p>

                    <p className="text-xs text-muted-foreground">Connected</p>
                  </div>
                </div>

                {canUnlink && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => void handleUnlink(account)}
                  >
                    <Unlink2 className="size-4" aria-hidden="true" />
                    Disconnect
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!isLoading && !hasGoogle && (
        <Button
          type="button"
          variant="outline"
          disabled={isPending || accounts.length === 0}
          onClick={() => void handleLinkGoogle()}
        >
          Connect Google
        </Button>
      )}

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
    </section>
  );
}
