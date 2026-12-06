import type { ReactNode } from "react";

import { desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { conversations } from "@/db/chat-schema";

import { auth } from "@/lib/auth";

import { GlobalAppShell } from "@/components/layout/global-app-shell";

interface ProtectedLayoutProps {
  children: ReactNode;
}

export default async function ProtectedLayout({
  children,
}: Readonly<ProtectedLayoutProps>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  // Temporary diagnostic: remove after verification.
  if (process.env.NODE_ENV === "development") {
    console.log("Profile image available:", Boolean(session.user.image));
  }

  const userConversations = await db
    .select({
      id: conversations.id,
      title: conversations.title,
    })
    .from(conversations)
    .where(eq(conversations.userId, session.user.id))
    .orderBy(desc(conversations.updatedAt));

  return (
    <GlobalAppShell
      conversations={userConversations}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      }}
    >
      {children}
    </GlobalAppShell>
  );
}
