import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingGuestsDashboard } from "@/components/dashboard/wedding-guests-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingGuestsPage({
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
    .select("id, slug")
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

  const [guestResult, responseResult] = await Promise.all([
    supabase
      .from("guests")
      .select(
        "id, name_en, name_my, email, phone, group_name, max_attendees, invitation_status, created_at",
      )
      .eq("wedding_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("rsvp_responses")
      .select(
        "guest_id, is_attending, attendee_count, dietary_notes, responded_at",
      )
      .eq("wedding_id", id)
      .order("responded_at", { ascending: false }),
  ]);
  if (guestResult.error) throw new Error("Unable to load your guest list.");
  if (responseResult.error) throw new Error("Unable to load RSVP responses.");

  return (
    <WeddingGuestsDashboard
      weddingId={wedding.id}
      slug={wedding.slug}
      guests={guestResult.data}
      responses={responseResult.data}
      canEdit={
        auth.isPlatformAdmin ||
        membership?.member_role === "owner" ||
        membership?.member_role === "editor"
      }
    />
  );
}
