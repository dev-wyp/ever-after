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
    .select(
      "id, slug, template_id, content_en, content_my, wedding_date, timezone",
    )
    .eq("id", id)
    .maybeSingle();
  if (weddingError) throw new Error("Unable to load wedding design settings.");
  if (!wedding) notFound();

  const [membershipResult, templatesResult, coverResult, eventResult] =
    await Promise.all([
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
      supabase
        .from("wedding_media")
        .select("storage_path")
        .eq("wedding_id", id)
        .eq("media_type", "image")
        .eq("is_cover", true)
        .maybeSingle(),
      supabase
        .from("wedding_events")
        .select("title_en, title_my, venue_name_en, venue_name_my, starts_at")
        .eq("wedding_id", id)
        .order("sort_order")
        .order("starts_at")
        .limit(1)
        .maybeSingle(),
    ]);
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (templatesResult.error)
    throw new Error("Unable to load available templates.");
  if (coverResult.error) throw new Error("Unable to load the cover image.");
  if (eventResult.error) throw new Error("Unable to load the wedding event.");

  const coverImage = coverResult.data
    ? await supabase.storage
        .from("wedding-media")
        .createSignedUrl(coverResult.data.storage_path, 3600)
    : null;
  if (coverImage?.error)
    throw new Error("Unable to create a template preview for the cover image.");

  return (
    <WeddingDesignDashboard
      weddingId={wedding.id}
      slug={wedding.slug}
      contentEn={wedding.content_en}
      contentMy={wedding.content_my}
      weddingDate={wedding.wedding_date}
      timezone={wedding.timezone}
      coverImage={coverImage?.data.signedUrl ?? null}
      event={eventResult.data}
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
