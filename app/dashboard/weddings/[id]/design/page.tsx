import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingDesignDashboard } from "@/components/dashboard/wedding-design-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { parseThemeConfig } from "@/lib/templates";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingDesignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!z.string().uuid().safeParse(id).success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, slug, template_id")
    .eq("id", id)
    .maybeSingle();
  if (weddingError) throw new Error("Unable to load wedding design settings.");
  if (!wedding) notFound();

  const [membershipResult, templatesResult] = await Promise.all([
    supabase
      .from("wedding_members")
      .select("member_role")
      .eq("wedding_id", id)
      .eq("profile_id", auth.user.id)
      .maybeSingle(),
    supabase
      .from("templates")
      .select("id, slug, name, description, theme_config")
      .eq("is_active", true)
      .eq("is_public", true)
      .order("name"),
  ]);
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (templatesResult.error)
    throw new Error("Unable to load available templates.");

  return (
    <WeddingDesignDashboard
      weddingId={wedding.id}
      slug={wedding.slug}
      selectedTemplateId={wedding.template_id}
      templates={templatesResult.data.map((template) => ({
        ...template,
        theme: parseThemeConfig(template.theme_config),
      }))}
      canEdit={
        auth.isPlatformAdmin ||
        membershipResult.data?.member_role === "owner" ||
        membershipResult.data?.member_role === "editor"
      }
      saved={query.saved === "1"}
      planRequired={query.error === "plan_required"}
    />
  );
}
