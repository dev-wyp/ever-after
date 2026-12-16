"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";
import type { Database, Json } from "@/types/database";

type Invitation =
  Database["public"]["Functions"]["resolve_invitation"]["Returns"][number];

const copy = {
  en: {
    language: "Choose language",
    invited: "You are warmly invited",
    open: "Open your invitation",
    skip: "Skip introduction",
    envelope: "A private invitation",
    greeting: "Dear",
    date: "Join us to celebrate",
    rsvp: "Respond to invitation",
    guestbook: "Leave a note",
    footer: "A day made for remembering.",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    invited: "လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်",
    open: "ဖိတ်စာကို ဖွင့်ကြည့်ရန်",
    skip: "မိတ်ဆက်မှုကို ကျော်ရန်",
    envelope: "ကိုယ်ပိုင်ဖိတ်စာ",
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
  const [coverReady, setCoverReady] = useState(false);
  const [opening, setOpening] = useState(false);
  const [coverDismissed, setCoverDismissed] = useState(false);
  const pageContentRef = useRef<HTMLElement | null>(null);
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
    setCoverReady(true);
  }, []);

  useEffect(() => {
    if (coverDismissed) pageContentRef.current?.focus({ preventScroll: true });
  }, [coverDismissed]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!opening) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timeoutId = window.setTimeout(
      () => setCoverDismissed(true),
      reducedMotion ? 0 : 1550,
    );
    return () => window.clearTimeout(timeoutId);
  }, [opening]);

  return (
    <>
      {coverReady && !coverDismissed && (
        <section
          className={`personalized-cover${opening ? " personalized-cover--opening" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-busy={opening}
          aria-label={t.envelope}
        >
          <Image
            className="personalized-cover-image"
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={82}
          />
          <div className="personalized-cover-wash" aria-hidden="true" />
          <div className="personalized-cover-frame">
            <p className="eyebrow">{t.envelope}</p>
            <div className="personalized-envelope-scene" aria-hidden="true">
              <div className="personalized-envelope">
                <span className="personalized-envelope-card">
                  <small>{guestName}</small>
                  <strong>{names}</strong>
                  <small>{date}</small>
                </span>
                <span className="personalized-envelope-flap" />
                <span className="personalized-envelope-seal">
                  E <i>&</i> A
                </span>
              </div>
            </div>
            <p className="cover-invite">
              {t.greeting} {guestName}
            </p>
            <p className="cover-names">{names}</p>
            <p className="cover-date">{date || t.invited}</p>
            <button
              className="text-button cover-button"
              type="button"
              onClick={() => setOpening(true)}
              disabled={opening}
              autoFocus
            >
              <span>{t.open}</span>
              <span aria-hidden="true">↗</span>
            </button>
            <button
              className="cover-skip"
              type="button"
              onClick={() => setCoverDismissed(true)}
              disabled={opening}
            >
              {t.skip}
            </button>
            <LanguageSwitch
              language={language}
              label={t.language}
              onChange={setLanguage}
            />
          </div>
        </section>
      )}
      <main
        ref={pageContentRef}
        className="personalized-invitation"
        tabIndex={-1}
        aria-hidden={coverReady && !coverDismissed}
        inert={coverReady && !coverDismissed}
      >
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
    </>
  );
}
