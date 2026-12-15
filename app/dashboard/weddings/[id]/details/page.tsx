import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { WeddingDetailsForm } from "@/components/dashboard/wedding-details-form";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { isoToWeddingLocalDateTime } from "@/lib/dates";
import { getAuthContext } from "@/lib/supabase/auth-context";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function WeddingDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");

  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!z.string().uuid().safeParse(id).success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: wedding, error } = await supabase
    .from("weddings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Unable to load wedding details.");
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
  const dateTimeLocal = isoToWeddingLocalDateTime(
    wedding.wedding_date,
    wedding.timezone,
  );

  return (
    <WeddingDetailsForm
      wedding={wedding}
      dateTimeLocal={dateTimeLocal}
      canEdit={canEdit}
      requiredFieldsMissing={query.error === "required_fields"}
    />
  );
}
