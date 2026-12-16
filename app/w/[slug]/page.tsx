import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicWedding } from "@/components/public/public-wedding";
import { SupabaseSetupNotice } from "@/components/system-notice";
import { getPublicWedding } from "@/lib/public-wedding";
import { parseThemeConfig } from "@/lib/templates";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

type RouteProps = { params: Promise<{ slug: string }> };

function contentText(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getPublicWedding(slug);
  if (!wedding) return { title: "Wedding invitation | EVER AFTER" };

  const names =
    contentText(wedding.content_en, "couple_names") ||
    contentText(wedding.content_en, "title") ||
    "Wedding invitation";
  return {
    title: `${names} | EVER AFTER`,
    description:
      contentText(wedding.content_en, "invitation") ||
      `Join ${names} as they celebrate their wedding.`,
    openGraph: {
      title: `${names} | EVER AFTER`,
      description: contentText(wedding.content_en, "invitation"),
      type: "website",
    },
  };
}

export default async function PublicWeddingPage({ params }: RouteProps) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const { slug } = await params;
  const wedding = await getPublicWedding(slug);
  if (!wedding) notFound();

  const supabase = await createSupabaseServerClient();
  const [
    eventsResult,
    messagesResult,
    storyResult,
    mediaResult,
    musicResult,
    templateResult,
  ] = await Promise.all([
    supabase
      .from("wedding_events")
      .select("*")
      .eq("wedding_id", wedding.id)
      .order("sort_order")
      .limit(50),
    supabase
      .from("guestbook_messages")
      .select("id, guest_name, message, created_at")
      .eq("wedding_id", wedding.id)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("wedding_sections")
      .select("content_en, content_my")
      .eq("wedding_id", wedding.id)
      .eq("section_key", "story")
      .eq("is_visible", true)
      .maybeSingle(),
    supabase
      .from("wedding_media")
      .select("id, storage_path, media_type, alt_en, alt_my, is_cover")
      .eq("wedding_id", wedding.id)
      .eq("section_key", "gallery")
      .order("is_cover", { ascending: false })
      .order("sort_order")
      .limit(30),
    supabase
      .from("wedding_media")
      .select("id, storage_path, alt_en, alt_my")
      .eq("wedding_id", wedding.id)
      .eq("section_key", "music")
      .eq("media_type", "audio")
      .order("created_at")
      .limit(6),
    wedding.template_id
      ? supabase
          .from("templates")
          .select("theme_config")
          .eq("id", wedding.template_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (
    eventsResult.error ||
    messagesResult.error ||
    storyResult.error ||
    mediaResult.error ||
    musicResult.error ||
    templateResult.error
  ) {
    throw new Error("Unable to load wedding details.");
  }
  const theme = templateResult.data
    ? parseThemeConfig(templateResult.data.theme_config)
    : ({ palette: "ivory", motion: "classic", font: "editorial" } as const);
  const media = await Promise.all(
    mediaResult.data.map(async (item) => {
      const { data, error } = await supabase.storage
        .from("wedding-media")
        .createSignedUrl(item.storage_path, 3600);
      if (error) throw new Error("Unable to load public wedding media.");
      return { ...item, signedUrl: data.signedUrl };
    }),
  );
  const musicTracks = await Promise.all(
    musicResult.data.map(async (musicItem) => {
      const { data, error } = await supabase.storage
        .from("wedding-media")
        .createSignedUrl(musicItem.storage_path, 3600);
      if (error) throw new Error("Unable to load wedding music.");
      return { ...musicItem, signedUrl: data.signedUrl };
    }),
  );

  return (
    <PublicWedding
      wedding={wedding}
      events={eventsResult.data}
      messages={messagesResult.data}
      story={storyResult.data}
      media={media}
      music={musicTracks[0] ?? null}
      musicTracks={musicTracks}
      theme={theme}
    />
  );
}
