import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import {
  SupabaseSetupNotice,
  SupabaseUnavailableNotice,
} from "@/components/system-notice";
import { getAuthContext } from "@/lib/supabase/auth-context";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const auth = await getAuthContext();
  if (auth.status === "unconfigured") return <SupabaseSetupNotice />;
  if (auth.status === "unavailable") return <SupabaseUnavailableNotice />;
  if (auth.status === "unauthenticated") redirect("/login");
  if (!auth.isPlatformAdmin) notFound();

  return (
    <DashboardFrame userEmail={auth.user.email ?? ""} isPlatformAdmin>
      {children}
    </DashboardFrame>
  );
}
