"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import { updateWeddingDetailsAction } from "@/app/dashboard/actions";
import type { Database, Json } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type Wedding = Pick<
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
    title: "Wedding details",
    intro: "Your words in English and Myanmar are edited separately.",
    weddingInfo: "Celebration details",
    slug: "Website address",
    date: "Wedding date and time",
    timezone: "Time zone",
    english: "English invitation",
    myanmar: "Myanmar invitation",
    names: "Couple names",
    message: "Invitation message",
    extras: "Optional invitation sections",
    optionalNote: "Leave a field empty to hide that section from the invitation.",
    familyNames: "Family names",
    familyAnnouncement: "A message from the families",
    dressCode: "Dress code",
    giftInformation: "Gift details and payment information",
    save: "Save details",
    saving: "Saving…",
    saved: "Your details have been saved.",
    readOnly: "You have view-only access to this wedding.",
    required: "Complete both languages and the wedding date before publishing.",
    validation: "Check each field and try again.",
    invalid_datetime: "That local date/time is invalid for this time zone.",
    wedding_unavailable: "This wedding is unavailable to your account.",
    slug_taken: "That website address is already in use.",
    save_failed: "Your changes could not be saved.",
    preview: "Preview and publishing",
    guests: "Guests & RSVPs",
    events: "Events",
    guestbook: "Guestbook",
    design: "Design",
    story: "Love story",
    media: "Gallery",
    settings: "Settings",
    back: "All weddings",
  },
  my: {
    title: "မင်္ဂလာအသေးစိတ်",
    intro: "အင်္ဂလိပ်နှင့် မြန်မာစာသားများကို သီးခြားပြင်ဆင်နိုင်ပါသည်။",
    weddingInfo: "မင်္ဂလာပွဲအသေးစိတ်",
    slug: "ဝက်ဘ်ဆိုက်လိပ်စာ",
    date: "မင်္ဂလာနေ့နှင့် အချိန်",
    timezone: "အချိန်ဇုန်",
    english: "အင်္ဂလိပ်ဖိတ်စာ",
    myanmar: "မြန်မာဖိတ်စာ",
    names: "ဇနီးမောင်နှံအမည်",
    message: "ဖိတ်ကြားစာ",
    extras: "ဖိတ်စာတွင် ထည့်နိုင်သော အပိုအကြောင်းအရာများ",
    optionalNote:
      "အလွတ်ထားပါက ထိုအပိုအပိုင်းကို ဖိတ်စာတွင် ပြသမည်မဟုတ်ပါ။",
    familyNames: "မိသားစုအမည်များ",
    familyAnnouncement: "မိသားစုများထံမှ စာတို",
    dressCode: "ဝတ်စားဆင်ယင်မှု",
    giftInformation: "လက်ဆောင်နှင့် ငွေလွှဲအချက်အလက်",
    save: "အသေးစိတ် သိမ်းရန်",
    saving: "သိမ်းဆည်းနေပါသည်…",
    saved: "မင်္ဂလာအသေးစိတ်ကို သိမ်းဆည်းပြီးပါပြီ။",
    readOnly: "ဤမင်္ဂလာဝက်ဘ်ဆိုက်ကို ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။",
    required: "ထုတ်ဝေမီ ဘာသာစကားနှစ်မျိုးနှင့် မင်္ဂလာနေ့ကို ဖြည့်စွက်ပါ။",
    validation: "အချက်အလက်များကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    invalid_datetime:
      "ဤအချိန်ဇုန်အတွက် ရွေးချယ်ထားသော ရက်စွဲနှင့်အချိန် မမှန်ကန်ပါ။",
    wedding_unavailable: "သင့်အကောင့်မှ ဤမင်္ဂလာကို အသုံးပြု၍မရပါ။",
    slug_taken: "ဤဝက်ဘ်ဆိုက်လိပ်စာကို အသုံးပြုပြီးပါပြီ။",
    save_failed: "ပြင်ဆင်ချက်များကို သိမ်း၍မရပါ။",
    preview: "အစမ်းကြည့်ရန်နှင့် ထုတ်ဝေရန်",
    guests: "ဧည့်သည်များနှင့် တုံ့ပြန်ချက်များ",
    events: "မင်္ဂလာအစီအစဉ်များ",
    guestbook: "ဧည့်သည်စာအုပ်",
    design: "ဒီဇိုင်း",
    story: "ချစ်ဇာတ်လမ်း",
    media: "ဓာတ်ပုံပြခန်း",
    settings: "ဆက်တင်များ",
    back: "မင်္ဂလာအားလုံး",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function contentText(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export function WeddingDetailsForm({
  wedding,
  dateTimeLocal,
  canEdit,
  requiredFieldsMissing,
}: {
  wedding: Wedding;
  dateTimeLocal: string;
  canEdit: boolean;
  requiredFieldsMissing: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    updateWeddingDetailsAction,
    initialState,
  );
  const englishNames = contentText(wedding.content_en, "couple_names");
  const englishInvitation = contentText(wedding.content_en, "invitation");
  const englishFamilyNames = contentText(wedding.content_en, "family_names");
  const englishFamilyAnnouncement = contentText(
    wedding.content_en,
    "family_announcement",
  );
  const englishDressCode = contentText(wedding.content_en, "dress_code");
  const englishGiftInformation = contentText(
    wedding.content_en,
    "gift_information",
  );
  const myanmarNames = contentText(wedding.content_my, "couple_names");
  const myanmarInvitation = contentText(wedding.content_my, "invitation");
  const myanmarFamilyNames = contentText(wedding.content_my, "family_names");
  const myanmarFamilyAnnouncement = contentText(
    wedding.content_my,
    "family_announcement",
  );
  const myanmarDressCode = contentText(wedding.content_my, "dress_code");
  const myanmarGiftInformation = contentText(
    wedding.content_my,
    "gift_information",
  );

  return (
    <>
      <div className="dashboard-toolbar">
        <div>
          <h1>{t.title}</h1>
          <p className="dashboard-intro">{t.intro}</p>
        </div>
        <div className="editor-actions">
          <Link className="dashboard-link-button" href="/dashboard">
            {t.back}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/preview`}
          >
            {t.preview}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/guests`}
          >
            {t.guests}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/events`}
          >
            {t.events}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/guestbook`}
          >
            {t.guestbook}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/design`}
          >
            {t.design}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/story`}
          >
            {t.story}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/media`}
          >
            {t.media}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${wedding.id}/settings`}
          >
            {t.settings}
          </Link>
        </div>
      </div>
      {requiredFieldsMissing && (
        <p className="form-message form-message--error" role="alert">
          {t.required}
        </p>
      )}
      {!canEdit && (
        <p className="form-message" role="status">
          {t.readOnly}
        </p>
      )}
      {state.status === "success" && (
        <p className="form-message form-message--success" role="status">
          {t.saved}
        </p>
      )}
      {state.status === "error" && (
        <p className="form-message form-message--error" role="alert">
          {messages[state.code ?? "validation"] ?? t.validation}
        </p>
      )}
      <form className="editor-form" action={formAction}>
        <input type="hidden" name="id" value={wedding.id} />
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.weddingInfo}</legend>
          <label>
            {t.slug}
            <input
              name="slug"
              defaultValue={wedding.slug}
              minLength={3}
              maxLength={80}
              required
            />
          </label>
          <label>
            {t.date}
            <input
              name="wedding_date"
              type="datetime-local"
              defaultValue={dateTimeLocal}
              required
            />
          </label>
          <label className="full-width">
            {t.timezone}
            <input
              name="timezone"
              defaultValue={wedding.timezone}
              maxLength={80}
              required
            />
          </label>
        </fieldset>
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.english}</legend>
          <label>
            {t.names}
            <input
              name="couple_names_en"
              defaultValue={englishNames}
              maxLength={160}
              required
            />
          </label>
          <label className="full-width">
            {t.message}
            <textarea
              name="invitation_en"
              defaultValue={englishInvitation}
              maxLength={2000}
              required
            />
          </label>
        </fieldset>
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.myanmar}</legend>
          <label>
            {t.names}
            <input
              name="couple_names_my"
              defaultValue={myanmarNames}
              maxLength={160}
              required
            />
          </label>
          <label className="full-width">
            {t.message}
            <textarea
              name="invitation_my"
              defaultValue={myanmarInvitation}
              maxLength={2000}
              required
            />
          </label>
        </fieldset>
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.extras}</legend>
          <p className="full-width dashboard-intro">{t.optionalNote}</p>
          <label>
            {t.english} · {t.familyNames}
            <input
              name="family_names_en"
              defaultValue={englishFamilyNames}
              maxLength={300}
            />
          </label>
          <label>
            {t.myanmar} · {t.familyNames}
            <input
              name="family_names_my"
              defaultValue={myanmarFamilyNames}
              maxLength={300}
            />
          </label>
          <label className="full-width">
            {t.english} · {t.familyAnnouncement}
            <textarea
              name="family_announcement_en"
              defaultValue={englishFamilyAnnouncement}
              maxLength={1200}
            />
          </label>
          <label className="full-width">
            {t.myanmar} · {t.familyAnnouncement}
            <textarea
              name="family_announcement_my"
              defaultValue={myanmarFamilyAnnouncement}
              maxLength={1200}
            />
          </label>
          <label>
            {t.english} · {t.dressCode}
            <textarea
              name="dress_code_en"
              defaultValue={englishDressCode}
              maxLength={600}
            />
          </label>
          <label>
            {t.myanmar} · {t.dressCode}
            <textarea
              name="dress_code_my"
              defaultValue={myanmarDressCode}
              maxLength={600}
            />
          </label>
          <label className="full-width">
            {t.english} · {t.giftInformation}
            <textarea
              name="gift_information_en"
              defaultValue={englishGiftInformation}
              maxLength={1200}
            />
          </label>
          <label className="full-width">
            {t.myanmar} · {t.giftInformation}
            <textarea
              name="gift_information_my"
              defaultValue={myanmarGiftInformation}
              maxLength={1200}
            />
          </label>
        </fieldset>
        {canEdit && (
          <div className="editor-actions">
            <Button
              className="dashboard-button"
              type="submit"
              disabled={pending}
            >
              {pending ? t.saving : t.save}
            </Button>
          </div>
        )}
      </form>
    </>
  );
}
