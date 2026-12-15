import { notFound } from "next/navigation";
import { PersonalizedInvitation } from "@/components/public/personalized-invitation";
import { SupabaseSetupNotice } from "@/components/system-notice";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function PersonalizedInvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const { token } = await params;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("resolve_invitation", {
    p_token: token,
  });
  if (error) throw new Error("Unable to load this invitation.");

  const invitation = data?.[0];
  if (!invitation) notFound();

  return <PersonalizedInvitation invitation={invitation} token={token} />;
}
