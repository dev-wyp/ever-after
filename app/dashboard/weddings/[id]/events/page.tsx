import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingEventsDashboard } from "@/components/dashboard/wedding-events-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { isoToWeddingLocalDateTime } from "@/lib/dates";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingEventsPage({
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
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, slug, timezone")
    .eq("id", id)
    .maybeSingle();
  if (weddingError) throw new Error("Unable to load this wedding.");
  if (!wedding) notFound();

  const { data: membership, error: membershipError } = await supabase
    .from("wedding_members")
    .select("member_role")
    .eq("wedding_id", id)
    .eq("profile_id", auth.user.id)
    .maybeSingle();
  if (membershipError) throw new Error("Unable to verify your wedding role.");

  const { data: events, error: eventsError } = await supabase
    .from("wedding_events")
    .select("*")
    .eq("wedding_id", id)
    .order("sort_order")
    .order("starts_at");
  if (eventsError) throw new Error("Unable to load wedding events.");

  return (
    <WeddingEventsDashboard
      weddingId={wedding.id}
      slug={wedding.slug}
      timezone={wedding.timezone}
      events={events.map((event) => ({
        ...event,
        starts_at_local: isoToWeddingLocalDateTime(
          event.starts_at,
          wedding.timezone,
        ),
        ends_at_local: isoToWeddingLocalDateTime(
          event.ends_at,
          wedding.timezone,
        ),
      }))}
      canEdit={
        auth.isPlatformAdmin ||
        membership?.member_role === "owner" ||
        membership?.member_role === "editor"
      }
    />
  );
}
