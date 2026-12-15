import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { SupabaseSetupNotice } from "@/components/system-notice";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("weddings")
    .select("id, slug, status, wedding_date, timezone, content_en, content_my")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load your wedding workspaces.");

  return <DashboardOverview weddings={data} />;
}
