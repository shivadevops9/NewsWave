"use client";

import { SessionProvider } from "next-auth/react";
import { AuthUserProvider } from "@/contexts/AuthUserContext";

export function SessionWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthUserProvider>{children}</AuthUserProvider>
    </SessionProvider>
  );
}
