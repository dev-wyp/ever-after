import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingGuestbookDashboard } from "@/components/dashboard/wedding-guestbook-dashboard";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingGuestbookPage({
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

  const [membershipResult, messagesResult] = await Promise.all([
    supabase
      .from("wedding_members")
      .select("member_role")
      .eq("wedding_id", id)
      .eq("profile_id", auth.user.id)
      .maybeSingle(),
    supabase
      .from("guestbook_messages")
      .select("id, guest_name, message, moderation_status, created_at")
      .eq("wedding_id", id)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  if (membershipResult.error)
    throw new Error("Unable to verify your wedding role.");
  if (messagesResult.error)
    throw new Error("Unable to load guestbook messages.");

  return (
    <WeddingGuestbookDashboard
      weddingId={wedding.id}
      slug={wedding.slug}
      messages={messagesResult.data}
      canEdit={
        auth.isPlatformAdmin ||
        membershipResult.data?.member_role === "owner" ||
        membershipResult.data?.member_role === "editor"
      }
    />
  );
}
