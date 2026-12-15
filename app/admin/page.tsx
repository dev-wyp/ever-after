import { notFound, redirect } from "next/navigation";
import { AdminOverview } from "@/components/admin/admin-overview";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; error?: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");
  if (!auth.isPlatformAdmin) notFound();

  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [
    profilesResult,
    weddingsResult,
    templatesResult,
    subscriptionsResult,
    plansResult,
    auditLogsResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, account_status, is_platform_admin, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("weddings")
      .select("id, slug, status, owner_id, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("templates")
      .select("id, slug, name, description, is_active, is_public")
      .order("name")
      .limit(100),
    supabase
      .from("subscriptions")
      .select("id, wedding_id, plan_id, status, provider, starts_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("subscription_plans")
      .select("id, slug, name, price_cents, currency")
      .eq("is_active", true)
      .order("price_cents"),
    supabase
      .from("audit_logs")
      .select(
        "id, actor_id, wedding_id, action, target_type, target_id, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (
    profilesResult.error ||
    weddingsResult.error ||
    templatesResult.error ||
    subscriptionsResult.error ||
    plansResult.error ||
    auditLogsResult.error
  ) {
    throw new Error("Unable to load platform administration data.");
  }

  return (
    <AdminOverview
      profiles={profilesResult.data}
      weddings={weddingsResult.data}
      templates={templatesResult.data}
      subscriptions={subscriptionsResult.data}
      plans={plansResult.data}
      auditLogs={auditLogsResult.data}
      updated={
        query.updated === "account" ||
        query.updated === "template" ||
        query.updated === "subscription"
      }
      templateInUse={query.error === "template_in_use"}
    />
  );
}
