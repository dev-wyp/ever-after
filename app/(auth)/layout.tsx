import type { ReactNode } from "react";
import Link from "next/link";
import { SupabaseSetupNotice } from "@/components/system-notice";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-shell">
      {!isSupabaseConfigured() ? (
        <SupabaseSetupNotice />
      ) : (
        <section className="auth-card">
          <Link className="wordmark auth-wordmark" href="/">EVER AFTER</Link>
          {children}
        </section>
      )}
    </main>
  );
}
