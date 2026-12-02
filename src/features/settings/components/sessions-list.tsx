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
    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <header>
        <h3 className="text-base font-semibold text-foreground">
          Active Sessions
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Review active sessions and sign out other devices.
        </p>
      </header>

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading sessions...
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {sessions.map((session) => (
            <li key={session.id} className="flex items-start gap-3 py-4">
              <MonitorSmartphone
                className="mt-1 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />

              <div className="min-w-0 space-y-1">
                <p className="wrap-break-word text-sm font-medium text-foreground">
                  {session.userAgent || "Unknown device"}
                </p>

                <p className="text-xs text-muted-foreground">
                  Signed in: {session.createdAt.toLocaleDateString()}
                </p>

                <p className="text-xs text-muted-foreground">
                  Expires: {session.expiresAt.toLocaleDateString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading || isPending}
          onClick={() => void handleRevokeOtherSessions()}
        >
          <ShieldCheck className="size-4" aria-hidden="true" />
          {isPending ? "Signing out..." : "Sign Out Other Devices"}
        </Button>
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
    </section>
  );
}
