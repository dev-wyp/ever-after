"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/auth/actions";
import { LanguageSwitch } from "@/components/public/language-switch";
import {
  DashboardLanguageProvider,
  useDashboardLanguage,
} from "./dashboard-language";

const copy = {
  en: {
    overview: "Overview",
    admin: "Platform admin",
    workspace: "Couple workspace",
    support: "Support center",
    language: "Choose language",
    signOut: "Sign out",
  },
  my: {
    overview: "အနှစ်ချုပ်",
    admin: "စီမံခန့်ခွဲသူ",
    workspace: "ဇနီးမောင်နှံ အလုပ်ခွင်",
    support: "အကူအညီစင်တာ",
    language: "ဘာသာစကားရွေးရန်",
    signOut: "ထွက်ရန်",
  },
} as const;

function DashboardFrameContent({
  userEmail,
  isPlatformAdmin,
  children,
}: {
  userEmail: string;
  isPlatformAdmin?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { language, setLanguage } = useDashboardLanguage();
  const t = copy[language];

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" href="/dashboard">
          EVER AFTER
        </Link>
        <p className="dashboard-caption">{t.workspace}</p>
        <nav className="dashboard-nav" aria-label={t.workspace}>
          <Link
            href="/dashboard"
            aria-current={pathname === "/dashboard" ? "page" : undefined}
          >
            {t.overview}
          </Link>
          <Link
            href="/dashboard/support"
            aria-current={
              pathname.startsWith("/dashboard/support") ? "page" : undefined
            }
          >
            {t.support}
          </Link>
          {isPlatformAdmin && (
            <>
              <Link
                href="/admin"
                aria-current={pathname === "/admin" ? "page" : undefined}
              >
                {t.admin}
              </Link>
              <Link
                href="/admin/support"
                aria-current={
                  pathname.startsWith("/admin/support") ? "page" : undefined
                }
              >
                {t.support}
              </Link>
            </>
          )}
        </nav>
      </aside>
      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <span className="dashboard-user-email">{userEmail}</span>
          <div className="dashboard-topbar-actions">
            <LanguageSwitch
              language={language}
              label={t.language}
              onChange={setLanguage}
            />
            <form action={logoutAction}>
              <Button className="dashboard-logout" type="submit" variant="text">
                {t.signOut}
              </Button>
            </form>
          </div>
        </header>
        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}

export function DashboardFrame({
  userEmail,
  isPlatformAdmin,
  children,
}: {
  userEmail: string;
  isPlatformAdmin?: boolean;
  children: ReactNode;
}) {
  return (
    <DashboardLanguageProvider>
      <DashboardFrameContent
        userEmail={userEmail}
        isPlatformAdmin={isPlatformAdmin}
      >
        {children}
      </DashboardFrameContent>
    </DashboardLanguageProvider>
  );
}
