import Link from "next/link";

export function SupabaseSetupNotice() {
  return (
    <section className="system-notice" role="status">
      <p className="eyebrow">Setup required</p>
      <h1>Connect your Supabase project</h1>
      <p>
        Authentication and tenant data are unavailable until the public Supabase
        URL and anon key are configured. No sample account or successful save is
        simulated.
      </p>
      <p>
        Copy <code>.env.example</code> to <code>.env.local</code>, set the
        Supabase values, then apply the migrations in{" "}
        <code>supabase/migrations</code>.
      </p>
      <Link href="/">Return to the invitation preview</Link>
    </section>
  );
}

export function SupabaseUnavailableNotice() {
  return (
    <section className="system-notice" role="alert">
      <p className="eyebrow">Service unavailable</p>
      <h1>We couldn’t verify your account</h1>
      <p>
        EVER AFTER could not reach Supabase to confirm your session. Check that
        your Supabase project is available and its public URL and anon key are
        correct, then try again.
      </p>
      <Link href="/login">Return to sign in</Link>
    </section>
  );
}

export function InlineError({ children }: { children: React.ReactNode }) {
  return (
    <p className="form-message form-message--error" role="alert">
      {children}
    </p>
  );
}
