import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthContext =
  | { status: "unconfigured" }
  | { status: "unavailable" }
  | { status: "unauthenticated" }
  | { status: "authenticated"; user: User; isPlatformAdmin: boolean };

export async function getAuthContext(): Promise<AuthContext> {
  if (!isSupabaseConfigured()) return { status: "unconfigured" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if (error.name === "AuthSessionMissingError") {
      return { status: "unauthenticated" };
    }
    console.error("Supabase authentication verification failed.", error);
    return { status: "unavailable" };
  }
  if (!data.user) return { status: "unauthenticated" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_platform_admin, account_status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Supabase profile lookup failed.", profileError);
    return { status: "unavailable" };
  }
  if (!profile) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError)
      throw new Error("Unable to end the unprovisioned user's session.");
    return { status: "unauthenticated" };
  }
  if (profile?.account_status === "suspended") {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError)
      throw new Error("Unable to end the suspended user's session.");
    return { status: "unauthenticated" };
  }

  return {
    status: "authenticated",
    user: data.user,
    isPlatformAdmin: profile?.is_platform_admin ?? false,
  };
}
