import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingPreviewControls } from "@/components/dashboard/wedding-preview-controls";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

function contentText(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export default async function WeddingPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: wedding, error } = await supabase
    .from("weddings")
    .select("id, slug, status, content_en, content_my")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Unable to load wedding publishing details.");
  if (!wedding) notFound();

  const { data: membership, error: membershipError } = await supabase
    .from("wedding_members")
    .select("member_role")
    .eq("wedding_id", id)
    .eq("profile_id", auth.user.id)
    .maybeSingle();
  if (membershipError) throw new Error("Unable to verify your wedding role.");

  const canEdit =
    auth.isPlatformAdmin ||
    membership?.member_role === "owner" ||
    membership?.member_role === "editor";
  const coupleNames =
    contentText(wedding.content_en, "couple_names") ||
    contentText(wedding.content_my, "couple_names") ||
    wedding.slug;

  return (
    <WeddingPreviewControls
      weddingId={wedding.id}
      slug={wedding.slug}
      coupleNames={coupleNames}
      published={wedding.status === "published"}
      canEdit={canEdit}
    />
  );
}
