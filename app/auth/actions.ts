"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  loginSchema,
  registerSchema,
  type ActionState,
} from "@/lib/validation";

function readFormData(formData: FormData): Record<string, FormDataEntryValue> {
  return Object.fromEntries(formData.entries());
}

function siteUrl(): string | null {
  const parsed = z.string().url().safeParse(process.env.NEXT_PUBLIC_SITE_URL);
  return parsed.success ? parsed.data.replace(/\/$/, "") : null;
}

export async function loginAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse(readFormData(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  if (!isSupabaseConfigured()) return { status: "error", code: "missing_config" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", code: "invalid_credentials" };
  redirect("/dashboard");
}

export async function registerAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse(readFormData(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  if (!isSupabaseConfigured()) return { status: "error", code: "missing_config" };

  const baseUrl = siteUrl();
  if (!baseUrl) return { status: "error", code: "site_url_required" };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${baseUrl}/auth/callback?next=%2Fdashboard`,
      data: {
        full_name: parsed.data.full_name,
        preferred_language: parsed.data.preferred_language,
      },
    },
  });
  if (error) return { status: "error", code: "account_creation_failed" };
  return { status: "success", code: "check_email" };
}

export async function forgotPasswordAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z.object({ email: loginSchema.shape.email }).safeParse(readFormData(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  if (!isSupabaseConfigured()) return { status: "error", code: "missing_config" };

  const baseUrl = siteUrl();
  if (!baseUrl) return { status: "error", code: "site_url_required" };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${baseUrl}/auth/callback?next=%2Freset-password`,
  });
  if (error) return { status: "error", code: "recovery_failed" };
  return { status: "success", code: "check_email" };
}

export async function resetPasswordAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z.object({ password: loginSchema.shape.password }).safeParse(readFormData(formData));
  if (!parsed.success) return { status: "error", code: "validation" };
  if (!isSupabaseConfigured()) return { status: "error", code: "missing_config" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", code: "recovery_failed" };
  redirect("/login?passwordUpdated=1");
}

export async function logoutAction(): Promise<void> {
  if (!isSupabaseConfigured()) redirect("/login");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error("Unable to sign out.");
  redirect("/login");
}
