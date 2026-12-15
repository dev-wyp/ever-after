import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingStoryDashboard } from "@/components/dashboard/wedding-story-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

function localizedValue(content: Json | null | undefined, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export default async function WeddingStoryPage({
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
  const [weddingResult, membershipResult, storyResult] = await Promise.all([
    supabase.from("weddings").select("id, slug").eq("id", id).maybeSingle(),
    supabase
      .from("wedding_members")
      .select("member_role")
      .eq("wedding_id", id)
      .eq("profile_id", auth.user.id)
      .maybeSingle(),
    supabase
      .from("wedding_sections")
      .select("content_en, content_my")
      .eq("wedding_id", id)
      .eq("section_key", "story")
      .maybeSingle(),
  ]);
  if (weddingResult.error) throw new Error("Unable to load this wedding.");
  if (!weddingResult.data) notFound();
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (storyResult.error) throw new Error("Unable to load the love story.");

  return (
    <WeddingStoryDashboard
      weddingId={weddingResult.data.id}
      slug={weddingResult.data.slug}
      titleEn={localizedValue(storyResult.data?.content_en, "title")}
      titleMy={localizedValue(storyResult.data?.content_my, "title")}
      bodyEn={localizedValue(storyResult.data?.content_en, "body")}
      bodyMy={localizedValue(storyResult.data?.content_my, "body")}
      canEdit={
        auth.isPlatformAdmin ||
        membershipResult.data?.member_role === "owner" ||
        membershipResult.data?.member_role === "editor"
      }
    />
  );
}
