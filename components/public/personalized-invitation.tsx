"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";
import type { Database, Json } from "@/types/database";

type Invitation =
  Database["public"]["Functions"]["resolve_invitation"]["Returns"][number];

const copy = {
  en: {
    language: "Choose language",
    invited: "You are warmly invited",
    greeting: "Dear",
    date: "Join us to celebrate",
    rsvp: "Respond to invitation",
    guestbook: "Leave a note",
    footer: "A day made for remembering.",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    invited: "လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်",
    greeting: "လေးစားရပါသော",
    date: "မင်္ဂလာပွဲသို့ ကြွရောက်ချီးမြှင့်ပါရန်",
    rsvp: "ဖိတ်စာကို အကြောင်းပြန်ရန်",
    guestbook: "စာတိုလေး ရေးပေးရန်",
    footer: "အမှတ်တရဖြစ်မည့် နေ့ရက်လေး။",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

const heroImage =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85";

function text(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export function PersonalizedInvitation({
  invitation,
  token,
}: {
  invitation: Invitation;
  token: string;
}) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const t = copy[language];
  const content =
    language === "en" ? invitation.content_en : invitation.content_my;
  const names =
    text(content, "couple_names") ||
    (language === "en"
      ? invitation.wedding_title_en
      : invitation.wedding_title_my) ||
    "Wedding invitation";
  const guestName =
    (language === "en" ? invitation.guest_name_en : invitation.guest_name_my) ||
    invitation.guest_name_en;
  const message = text(content, "invitation");
  const date = invitation.wedding_date
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: invitation.timezone,
      }).format(new Date(invitation.wedding_date))
    : "";
  const tokenQuery = `token=${encodeURIComponent(token)}`;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <main className="personalized-invitation">
      <header className="personalized-header">
        <span className="wordmark">EVER AFTER</span>
        <LanguageSwitch
          language={language}
          label={t.language}
          onChange={setLanguage}
        />
      </header>
      <section className="personalized-hero">
        <Image
          src={heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={82}
        />
        <div className="personalized-frame">
          <p className="eyebrow">{t.invited}</p>
          <p className="personalized-greeting">
            {t.greeting} {guestName},
          </p>
          <h1>{names}</h1>
          <p className="personalized-message">{message}</p>
          {date && (
            <p className="personalized-date">
              {t.date}
              <br />
              {date}
            </p>
          )}
          <div className="personalized-actions">
            <Link
              className="dashboard-button"
              href={`/w/${invitation.wedding_slug}/rsvp?${tokenQuery}`}
            >
              {t.rsvp}
            </Link>
            <Link
              className="dashboard-link-button"
              href={`/w/${invitation.wedding_slug}/guestbook?${tokenQuery}`}
            >
              {t.guestbook}
            </Link>
          </div>
        </div>
      </section>
      <footer className="public-wedding-footer">
        <span className="public-wedding-footer-names">{names}</span>
        <p>{t.footer}</p>
      </footer>
    </main>
  );
}
