"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import { createWeddingAction } from "@/app/dashboard/actions";
import type { Database, Json } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type WeddingSummary = Pick<
  Database["public"]["Tables"]["weddings"]["Row"],
  | "id"
  | "slug"
  | "status"
  | "wedding_date"
  | "timezone"
  | "content_en"
  | "content_my"
>;

const initialState = { status: "idle" as const };

const copy = {
  en: {
    title: "Your wedding workspace.",
    intro: "Shape your celebration, one thoughtful detail at a time.",
    websites: "Your weddings",
    published: "Published",
    drafts: "Drafts",
    createTitle: "Begin your invitation",
    createIntro:
      "Add each language independently. Your words are never auto-translated.",
    slug: "Website address",
    date: "Wedding date and time",
    timezone: "Time zone",
    namesEn: "Couple names — English",
    namesMy: "Couple names — Myanmar",
    invitationEn: "Invitation message — English",
    invitationMy: "Invitation message — Myanmar",
    create: "Create wedding website",
    creating: "Creating…",
    details: "Edit details",
    openSite: "Open website",
    draft: "Draft",
    live: "Published",
    empty: "Your wedding websites will appear here.",
    validation: "Check each field and try again.",
    invalid_datetime: "That local date/time is invalid for this time zone.",
    slug_taken: "That website address is already in use.",
    create_failed: "The wedding could not be created. Please try again.",
    slugHint: "Lowercase letters, numbers, and hyphens",
    timezoneHint: "Use an IANA time zone, for example Asia/Yangon.",
  },
  my: {
    title: "သင့်မင်္ဂလာ အလုပ်ခွင်။",
    intro: "အမှတ်တရပွဲတော်ကို အသေးစိတ်တစ်ခုချင်းစီ ဖန်တီးလိုက်ပါ။",
    websites: "သင့်မင်္ဂလာဝက်ဘ်ဆိုက်များ",
    published: "ထုတ်ဝေပြီး",
    drafts: "မူကြမ်း",
    createTitle: "ဖိတ်စာကို စတင်ဖန်တီးရန်",
    createIntro:
      "ဘာသာစကားတစ်ခုစီအတွက် သီးခြားရေးသားပါ။ အလိုအလျောက် ဘာသာပြန်မည်မဟုတ်ပါ။",
    slug: "ဝက်ဘ်ဆိုက်လိပ်စာ",
    date: "မင်္ဂလာနေ့နှင့် အချိန်",
    timezone: "အချိန်ဇုန်",
    namesEn: "ဇနီးမောင်နှံအမည် — အင်္ဂလိပ်",
    namesMy: "ဇနီးမောင်နှံအမည် — မြန်မာ",
    invitationEn: "ဖိတ်ကြားစာ — အင်္ဂလိပ်",
    invitationMy: "ဖိတ်ကြားစာ — မြန်မာ",
    create: "မင်္ဂလာဝက်ဘ်ဆိုက် ဖန်တီးရန်",
    creating: "ဖန်တီးနေပါသည်…",
    details: "အသေးစိတ် ပြင်ဆင်ရန်",
    openSite: "ဝက်ဘ်ဆိုက်ကို ဖွင့်ရန်",
    draft: "မူကြမ်း",
    live: "ထုတ်ဝေပြီး",
    empty: "သင့်မင်္ဂလာဝက်ဘ်ဆိုက်များ ဤနေရာတွင် ပေါ်လာပါမည်။",
    validation: "အကွက်တစ်ခုစီကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    invalid_datetime:
      "ဤအချိန်ဇုန်အတွက် ရွေးချယ်ထားသော ရက်စွဲနှင့်အချိန် မမှန်ကန်ပါ။",
    slug_taken: "ဤဝက်ဘ်ဆိုက်လိပ်စာကို အသုံးပြုပြီးပါပြီ။",
    create_failed: "ဝက်ဘ်ဆိုက် ဖန်တီး၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    slugHint: "အင်္ဂလိပ်စာလုံးအသေး၊ နံပါတ်နှင့် တုံးတိုများသာ အသုံးပြုပါ",
    timezoneHint: "ဥပမာ Asia/Yangon ကဲ့သို့ IANA အချိန်ဇုန်ကို အသုံးပြုပါ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function textFromContent(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

function CreateWeddingForm() {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    createWeddingAction,
    initialState,
  );

  return (
    <section className="dashboard-panel">
      <p className="eyebrow">{t.createTitle}</p>
      <h2>{t.createTitle}</h2>
      <p className="dashboard-intro">{t.createIntro}</p>
      <form className="editor-form" action={formAction}>
        <fieldset>
          <legend>{t.slug}</legend>
          <label className="full-width">
            {t.slug}
            <input name="slug" minLength={3} maxLength={80} required />
            <small>{t.slugHint}</small>
          </label>
          <label>
            {t.date}
            <input name="wedding_date" type="datetime-local" required />
          </label>
          <label>
            {t.timezone}
            <input
              name="timezone"
              defaultValue="Asia/Yangon"
              maxLength={80}
              required
            />
            <small>{t.timezoneHint}</small>
          </label>
        </fieldset>
        <fieldset>
          <legend>
            {t.namesEn} / {t.namesMy}
          </legend>
          <label>
            {t.namesEn}
            <input name="couple_names_en" maxLength={160} required />
          </label>
          <label>
            {t.namesMy}
            <input name="couple_names_my" maxLength={160} required />
          </label>
          <label>
            {t.invitationEn}
            <textarea name="invitation_en" maxLength={2000} required />
          </label>
          <label>
            {t.invitationMy}
            <textarea name="invitation_my" maxLength={2000} required />
          </label>
        </fieldset>
        {state.status === "error" && (
          <p className="form-message form-message--error" role="alert">
            {messages[state.code ?? "validation"] ?? t.validation}
          </p>
        )}
        <div className="editor-actions">
          <Button className="dashboard-button" type="submit" disabled={pending}>
            {pending ? t.creating : t.create}
          </Button>
        </div>
      </form>
    </section>
  );
}

export function DashboardOverview({
  weddings,
}: {
  weddings: WeddingSummary[];
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const publishedCount = weddings.filter(
    (wedding) => wedding.status === "published",
  ).length;

  return (
    <>
      <h1>{t.title}</h1>
      <p className="dashboard-intro">{t.intro}</p>

      <div className="dashboard-cards">
        <article className="dashboard-card">
          <span className="stat-label">{t.websites}</span>
          <strong className="stat-value">{weddings.length}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.published}</span>
          <strong className="stat-value">{publishedCount}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.drafts}</span>
          <strong className="stat-value">
            {weddings.length - publishedCount}
          </strong>
        </article>
      </div>

      <section className="dashboard-section">
        <h2>{t.websites}</h2>
        {weddings.length === 0 ? (
          <p className="empty-state" role="status">
            {t.empty}
          </p>
        ) : (
          <div className="wedding-list">
            {weddings.map((wedding) => {
              const content =
                language === "en" ? wedding.content_en : wedding.content_my;
              const coupleNames =
                textFromContent(content, "couple_names") ||
                textFromContent(wedding.content_en, "couple_names") ||
                wedding.slug;
              return (
                <article className="wedding-row" key={wedding.id}>
                  <div>
                    <h2>{coupleNames}</h2>
                    <p>{wedding.slug}</p>
                    <span
                      className={`status-pill${wedding.status === "published" ? " status-pill--published" : ""}`}
                    >
                      {wedding.status === "published" ? t.live : t.draft}
                    </span>
                  </div>
                  <div className="editor-actions">
                    <Link
                      className="dashboard-link-button"
                      href={`/dashboard/weddings/${wedding.id}/details`}
                    >
                      {t.details}
                    </Link>
                    {wedding.status === "published" && (
                      <Link
                        className="dashboard-link-button"
                        href={`/w/${wedding.slug}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t.openSite}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <CreateWeddingForm />
    </>
  );
}
