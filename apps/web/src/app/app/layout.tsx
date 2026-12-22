import React from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    return <AuthGate />;
  }

  return (
    <AppShell user={{ id: user.id, email: user.email, name: user.name }}>
      {children}
    </AppShell>
  );
}
