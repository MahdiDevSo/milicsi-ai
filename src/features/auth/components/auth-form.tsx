"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { GoogleSignInButton } from "./google-sign-in-button";

type AuthMode = "sign-in" | "sign-up";

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Request state
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  // Submit credentials to Better Auth
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) return;

    setIsPending(true);
    setError("");

    try {
      if (isSignUp) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });

        if (result.error) {
          setError(
            "Unable to create account. Check your details or try signing in.",
          );
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
        });

        if (result.error) {
          setError("Invalid email or password.");
          return;
        }
      }

      // Go to the protected chat after authentication
      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Official Garaad branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-brand-navy text-brand-green">
            <BrainCircuit size={25} aria-hidden="true" />
          </div>

          <h1 className="text-2xl font-semibold text-foreground">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {isSignUp
              ? "Start your journey with Garaad AI."
              : "Sign in to your Garaad AI workspace."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-line bg-surface p-6"
        >
          {/* Full name is required for registration */}
          {isSignUp && (
            <div className="space-y-2">
              <label
                htmlFor="auth-name"
                className="block text-sm font-medium text-foreground"
              >
                Full name
              </label>

              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Your full name"
              />
            </div>
          )}

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-foreground"
            >
              Email address
            </label>

            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="you@example.com"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-foreground"
            >
              Password
            </label>

            <input
              id="auth-password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Enter your password"
            />

            {isSignUp && (
              <p className="text-xs text-muted-foreground">
                Use at least 8 characters.
              </p>
            )}
          </div>

          {/* Authentication errors */}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          {/* Submit */}
          <Button type="submit" disabled={isPending} className="h-11 w-full">
            {isPending
              ? "Please wait..."
              : isSignUp
                ? "Create account"
                : "Sign in"}
          </Button>
        </form>

        {/* Alternative authentication method */}
        <div className="mt-6">
          {/* Visual divider */}
          <div className="mb-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />

            <span className="text-xs text-muted-foreground">OR</span>

            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Google OAuth */}
          <GoogleSignInButton />
        </div>

        {/* Switch between auth pages */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </div>
    </main>
  );
}
