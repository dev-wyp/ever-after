import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingSettingsDashboard } from "@/components/dashboard/wedding-settings-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingSettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!z.string().uuid().safeParse(id).success) notFound();

  const supabase = await createSupabaseServerClient();
  const [weddingResult, membershipResult, settingsResult] = await Promise.all([
    supabase.from("weddings").select("id, slug").eq("id", id).maybeSingle(),
    supabase
      .from("wedding_members")
      .select("member_role")
      .eq("wedding_id", id)
      .eq("profile_id", auth.user.id)
      .maybeSingle(),
    supabase
      .from("wedding_settings")
      .select("privacy")
      .eq("wedding_id", id)
      .maybeSingle(),
  ]);
  if (weddingResult.error) throw new Error("Unable to load this wedding.");
  if (!weddingResult.data) notFound();
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (settingsResult.error) throw new Error("Unable to load wedding settings.");
  if (!settingsResult.data)
    throw new Error("Wedding settings are unavailable.");

  return (
    <WeddingSettingsDashboard
      weddingId={weddingResult.data.id}
      slug={weddingResult.data.slug}
      privacy={settingsResult.data.privacy}
      canEdit={
        auth.isPlatformAdmin ||
        membershipResult.data?.member_role === "owner" ||
        membershipResult.data?.member_role === "editor"
      }
      saved={query.saved === "1"}
    />
  );
}
