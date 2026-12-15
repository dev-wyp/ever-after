import { notFound, redirect } from "next/navigation";
import { SupportCenter } from "@/components/support/support-center";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminSupportPage() {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");
  if (!auth.isPlatformAdmin) notFound();

  const supabase = await createSupabaseServerClient();
  const [ticketsResult, messagesResult, profilesResult, weddingsResult] =
    await Promise.all([
      supabase
        .from("support_tickets")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(100),
      supabase
        .from("support_ticket_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("profiles").select("id, full_name").limit(500),
      supabase.from("weddings").select("id, slug").limit(500),
    ]);
  if (
    ticketsResult.error ||
    messagesResult.error ||
    profilesResult.error ||
    weddingsResult.error
  ) {
    throw new Error("Unable to load platform support requests.");
  }

  return (
    <SupportCenter
      tickets={ticketsResult.data}
      messages={messagesResult.data}
      weddings={weddingsResult.data}
      profiles={profilesResult.data}
      isAdmin
    />
  );
}
