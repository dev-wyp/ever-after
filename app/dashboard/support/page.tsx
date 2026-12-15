import { redirect } from "next/navigation";
import { SupportCenter } from "@/components/support/support-center";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function CoupleSupportPage() {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const supabase = await createSupabaseServerClient();
  const [ticketsResult, messagesResult, weddingsResult] = await Promise.all([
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
    supabase.from("weddings").select("id, slug").order("created_at"),
  ]);
  if (ticketsResult.error || messagesResult.error || weddingsResult.error) {
    throw new Error("Unable to load your support center.");
  }

  return (
    <SupportCenter
      tickets={ticketsResult.data}
      messages={messagesResult.data}
      weddings={weddingsResult.data}
    />
  );
}
