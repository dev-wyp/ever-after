import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingMediaDashboard } from "@/components/dashboard/wedding-media-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingMediaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cover?: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!z.string().uuid().safeParse(id).success) notFound();

  const supabase = await createSupabaseServerClient();
  const [weddingResult, membershipResult, mediaResult] = await Promise.all([
    supabase.from("weddings").select("id, slug").eq("id", id).maybeSingle(),
    supabase
      .from("wedding_members")
      .select("member_role")
      .eq("wedding_id", id)
      .eq("profile_id", auth.user.id)
      .maybeSingle(),
    supabase
      .from("wedding_media")
      .select(
        "id, media_type, mime_type, file_size_bytes, storage_path, alt_en, alt_my, is_cover, created_at",
      )
      .eq("wedding_id", id)
      .order("sort_order")
      .order("created_at", { ascending: false }),
  ]);
  if (weddingResult.error) throw new Error("Unable to load this wedding.");
  if (!weddingResult.data) notFound();
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (mediaResult.error) throw new Error("Unable to load wedding media.");

  const media = await Promise.all(
    mediaResult.data.map(async (item) => {
      const { data, error } = await supabase.storage
        .from("wedding-media")
        .createSignedUrl(item.storage_path, 3600);
      if (error)
        throw new Error("Unable to create a preview for wedding media.");
      return { ...item, signedUrl: data.signedUrl };
    }),
  );

  return (
    <WeddingMediaDashboard
      weddingId={weddingResult.data.id}
      slug={weddingResult.data.slug}
      media={media}
      coverUpdated={query.cover === "1"}
      canEdit={
        auth.isPlatformAdmin ||
        membershipResult.data?.member_role === "owner" ||
        membershipResult.data?.member_role === "editor"
      }
    />
  );
}
