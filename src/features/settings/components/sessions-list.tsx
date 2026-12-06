"use client";

import { useCallback, useEffect, useState } from "react";
import { MonitorSmartphone, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface SafeSession {
  id: string;
  createdAt: Date;
  expiresAt: Date;
  userAgent?: string | null;
}

export function SessionsList() {
  const [sessions, setSessions] = useState<SafeSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSessions = useCallback(() => {
    return authClient
      .listSessions()
      .then((response) => {
        if (response.error || !response.data) {
          throw new Error("Unable to load sessions.");
        }

        setSessions(
          response.data.map((session) => ({
            id: session.id,
            createdAt: new Date(session.createdAt),
            expiresAt: new Date(session.expiresAt),
            userAgent: session.userAgent,
          })),
        );
      })
      .catch(() => {
        setError("Unable to load active sessions.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  async function handleRevokeOtherSessions() {
    if (isPending) return;

    setIsPending(true);
    setError("");
    setSuccess("");

    try {
      const response = await authClient.revokeOtherSessions();

      if (response.error) {
        throw new Error("Unable to revoke sessions.");
      }

      setSuccess("Other sessions have been signed out.");

      setIsLoading(true);
      await loadSessions();
    } catch {
      setError("Unable to revoke other sessions.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <header className="space-y-1.5 px-5 pt-5 pb-5 sm:px-7 sm:pt-7">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          Active Sessions
        </h3>

        <p className="text-sm leading-6 text-muted-foreground">
          Review active sessions and sign out other devices.
        </p>
      </header>

      <div className="px-5 sm:px-7">
        {isLoading ? (
          <p
            role="status"
            className="border-t border-border py-5 text-sm text-muted-foreground"
          >
            Loading sessions...
          </p>
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex items-start gap-4 py-4 sm:items-center"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted">
                  <MonitorSmartphone
                    className="size-5 text-muted-foreground"
                    aria-hidden="true"
                  />
                </span>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="wrap-break-word text-sm font-semibold text-foreground">
                    {session.userAgent || "Unknown device"}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-5 text-muted-foreground">
                    <p>Signed in: {session.createdAt.toLocaleDateString()}</p>

                    <p>Expires: {session.expiresAt.toLocaleDateString()}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-4 border-t border-border bg-surface-muted/40 px-5 py-4 sm:px-7">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading || isPending}
          onClick={() => void handleRevokeOtherSessions()}
          className="min-h-10 rounded-lg"
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
          {isPending ? "Signing out..." : "Sign Out Other Devices"}
        </Button>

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
    </section>
  );
}
