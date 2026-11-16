import Link from "next/link";
import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4">
      <section className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8 text-center">
        <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-surface-muted text-destructive">
          <AlertCircle size={24} aria-hidden="true" />
        </div>

        <h1 className="text-xl font-semibold text-foreground">
          Authentication unsuccessful
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          We could not complete Google sign-in. Please try again or use your
          email and password.
        </p>

        <Button className="mt-6 w-full" render={<Link href="/sign-in" />}>
          Back to Sign in
        </Button>
      </section>
    </main>
  );
}
