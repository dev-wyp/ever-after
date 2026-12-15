import { notFound } from "next/navigation";
import { PublicRsvpForm } from "@/components/public/public-actions";
import { SupabaseSetupNotice } from "@/components/system-notice";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { invitationTokenSchema } from "@/lib/validation";

export default async function RsvpPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const parsedToken = invitationTokenSchema.safeParse(query.token);
  if (!parsedToken.success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("resolve_invitation", {
    p_token: parsedToken.data,
  });
  if (error) throw new Error("Unable to load this invitation.");

  const invitation = data?.[0];
  if (!invitation || invitation.wedding_slug !== slug) notFound();

  return (
    <PublicRsvpForm
      weddingSlug={slug}
      token={parsedToken.data}
      guestName={invitation.guest_name_en}
      maxAttendees={invitation.max_attendees}
    />
  );
}
