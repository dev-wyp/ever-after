"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  submitGuestbookAction,
  submitRsvpAction,
} from "@/app/dashboard/actions";
import type { ActionState } from "@/lib/validation";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";

const initialState: ActionState = { status: "idle" };

const copy = {
  en: {
    language: "Choose language",
    rsvpEyebrow: "A personal invitation",
    rsvpTitle: "Will you join us?",
    welcome: "Dear",
    attendance: "Will you be celebrating with us?",
    attending: "Joyfully accepts",
    declining: "Regretfully declines",
    guests: "Number attending",
    dietary: "Dietary notes",
    dietaryPlaceholder: "Please share any dietary requirements",
    message: "A note for the couple",
    messagePlaceholder: "Optional",
    sendRsvp: "Send your reply",
    pending: "Sending…",
    rsvpSuccessTitle: "We can’t wait to see you",
    guestbookSuccessTitle: "Your words are a gift",
    rsvpSaved: "Thank you. Your reply has been received.",
    guestbookLink: "Leave a note for the guestbook",
    back: "Return to your invitation",
    guestbookEyebrow: "Leave a little love",
    guestbookTitle: "A note for the couple",
    yourName: "Your name",
    yourMessage: "Your message",
    sendMessage: "Send your message",
    messageSaved: "Thank you. Your message is with the couple for approval.",
    validation: "Please check your answers and try again.",
    rate_limited: "Please wait a few minutes before trying again.",
    invitation_unavailable: "This invitation is no longer available.",
    rsvpLabel: "RSVP details",
    guestbookLabel: "Guestbook message",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    rsvpEyebrow: "ကိုယ်ပိုင်ဖိတ်စာ",
    rsvpTitle: "ကြွရောက်ချီးမြှင့်နိုင်ပါမည်လား။",
    welcome: "လေးစားရပါသော",
    attendance: "ကျွန်ုပ်တို့နှင့်အတူ ပျော်ရွှင်ပေးနိုင်ပါမည်လား။",
    attending: "ကြွရောက်ပါမည်",
    declining: "မကြွရောက်နိုင်ပါ",
    guests: "တက်ရောက်မည့် ဦးရေ",
    dietary: "အစားအသောက်ဆိုင်ရာ လိုအပ်ချက်",
    dietaryPlaceholder: "အစားအသောက်ဆိုင်ရာ လိုအပ်ချက်များကို ရေးပေးပါ",
    message: "ဇနီးမောင်နှံထံ စာတို",
    messagePlaceholder: "မဖြစ်မနေ မဟုတ်ပါ",
    sendRsvp: "အကြောင်းပြန်ရန်",
    pending: "ပေးပို့နေပါသည်…",
    rsvpSuccessTitle: "သင့်ကို တွေ့ရဖို့ မျှော်လင့်နေပါသည်",
    guestbookSuccessTitle: "သင့်စကားလက်ဆောင်လေးအတွက် ကျေးဇူးတင်ပါသည်",
    rsvpSaved: "ကျေးဇူးတင်ပါသည်။ သင့်အကြောင်းပြန်ချက်ကို လက်ခံရရှိပါပြီ။",
    guestbookLink: "ဧည့်သည်စာအုပ်တွင် စာတိုရေးရန်",
    back: "ဖိတ်စာသို့ ပြန်ရန်",
    guestbookEyebrow: "မေတ္တာစကားလေး ပေးပို့ရန်",
    guestbookTitle: "ဇနီးမောင်နှံထံ စာတို",
    yourName: "သင့်အမည်",
    yourMessage: "သင့်စာတို",
    sendMessage: "စာတိုပေးပို့ရန်",
    messageSaved:
      "ကျေးဇူးတင်ပါသည်။ သင့်စာတိုကို အတည်ပြုရန် ဇနီးမောင်နှံထံ ပေးပို့ပြီးပါပြီ။",
    validation: "အချက်အလက်များကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပါ။",
    rate_limited: "မိနစ်အနည်းငယ်စောင့်ပြီးမှ ထပ်မံကြိုးစားပါ။",
    invitation_unavailable: "ဤဖိတ်စာကို အသုံးပြု၍မရတော့ပါ။",
    rsvpLabel: "အကြောင်းပြန်ချက်",
    guestbookLabel: "ဧည့်သည်စာအုပ် စာတို",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

function messageFor(
  code: string | undefined,
  language: PublicLanguage,
  fallback: string,
): string {
  if (!code) return fallback;
  const localizedMessages: Record<string, string> = copy[language];
  return localizedMessages[code] ?? fallback;
}

export function PublicRsvpForm({
  weddingSlug,
  token,
  guestName,
  maxAttendees,
}: {
  weddingSlug: string;
  token: string;
  guestName: string;
  maxAttendees: number;
}) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");
  const [attendeeCount, setAttendeeCount] = useState(1);
  const [state, formAction, pending] = useActionState(
    submitRsvpAction,
    initialState,
  );
  const t = copy[language];
  const invitationHref = `/invite/${encodeURIComponent(token)}`;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <main className="public-action-shell">
      <section className="public-action-card">
        <div className="public-action-top">
          <Link className="wordmark" href={invitationHref}>
            EVER AFTER
          </Link>
          <LanguageSwitch
            language={language}
            label={t.language}
            onChange={setLanguage}
          />
        </div>
        <p className="eyebrow">{t.rsvpEyebrow}</p>
        <h1>{t.rsvpTitle}</h1>
        <p className="public-action-intro">
          {t.welcome} {guestName},
        </p>

        {state.status === "success" ? (
          <div className="public-action-success" role="status">
            <span className="public-success-ornament" aria-hidden="true">
              ✦
            </span>
            <p className="eyebrow">{t.rsvpSuccessTitle}</p>
            <h2>{guestName}</h2>
            <p>{t.rsvpSaved}</p>
          </div>
        ) : (
          <>
            {state.status === "error" && (
              <p className="form-message form-message--error" role="alert">
                {messageFor(state.code, language, t.validation)}
              </p>
            )}
            <form
              className="public-action-form"
              action={formAction}
              aria-label={t.rsvpLabel}
            >
              <input type="hidden" name="token" value={token} />
              <fieldset>
                <legend>{t.attendance}</legend>
                <label className="public-choice">
                  <input
                    type="radio"
                    name="attendance"
                    value="yes"
                    checked={attendance === "yes"}
                    onChange={() => setAttendance("yes")}
                  />
                  <span>{t.attending}</span>
                </label>
                <label className="public-choice">
                  <input
                    type="radio"
                    name="attendance"
                    value="no"
                    checked={attendance === "no"}
                    onChange={() => setAttendance("no")}
                  />
                  <span>{t.declining}</span>
                </label>
              </fieldset>
              {attendance === "yes" ? (
                <label>
                  {t.guests}
                  <input
                    type="number"
                    name="attendee_count"
                    min={1}
                    max={maxAttendees}
                    value={attendeeCount}
                    onChange={(event) =>
                      setAttendeeCount(Number(event.target.value))
                    }
                    required
                  />
                </label>
              ) : (
                <input type="hidden" name="attendee_count" value="0" />
              )}
              <label>
                {t.dietary}
                <textarea
                  name="dietary_notes"
                  maxLength={500}
                  placeholder={t.dietaryPlaceholder}
                />
              </label>
              <label>
                {t.message}
                <textarea
                  name="message"
                  maxLength={1000}
                  placeholder={t.messagePlaceholder}
                />
              </label>
              <button
                className="dashboard-button"
                type="submit"
                disabled={pending}
              >
                {pending ? t.pending : t.sendRsvp}
              </button>
            </form>
          </>
        )}

        <div className="public-action-links">
          <Link
            href={`/w/${weddingSlug}/guestbook?token=${encodeURIComponent(token)}`}
          >
            {t.guestbookLink}
          </Link>
          <Link href={invitationHref}>{t.back}</Link>
        </div>
      </section>
    </main>
  );
}

export function PublicGuestbookForm({
  weddingSlug,
  token,
  guestName,
}: {
  weddingSlug: string;
  token: string;
  guestName: string;
}) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [state, formAction, pending] = useActionState(
    submitGuestbookAction,
    initialState,
  );
  const t = copy[language];
  const invitationHref = `/invite/${encodeURIComponent(token)}`;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <main className="public-action-shell">
      <section className="public-action-card">
        <div className="public-action-top">
          <Link className="wordmark" href={invitationHref}>
            EVER AFTER
          </Link>
          <LanguageSwitch
            language={language}
            label={t.language}
            onChange={setLanguage}
          />
        </div>
        <p className="eyebrow">{t.guestbookEyebrow}</p>
        <h1>{t.guestbookTitle}</h1>
        {state.status === "success" ? (
          <div className="public-action-success" role="status">
            <span className="public-success-ornament" aria-hidden="true">
              ✦
            </span>
            <p className="eyebrow">{t.guestbookSuccessTitle}</p>
            <p>{t.messageSaved}</p>
          </div>
        ) : (
          <form
            className="public-action-form"
            action={formAction}
            aria-label={t.guestbookLabel}
          >
            <input type="hidden" name="token" value={token} />
            <label>
              {t.yourName}
              <input
                name="guest_name"
                defaultValue={guestName}
                minLength={1}
                maxLength={120}
                required
              />
            </label>
            <label>
              {t.yourMessage}
              <textarea
                name="message"
                minLength={1}
                maxLength={1200}
                required
              />
            </label>
            {state.status === "error" && (
              <p className="form-message form-message--error" role="alert">
                {messageFor(state.code, language, t.validation)}
              </p>
            )}
            <button
              className="dashboard-button"
              type="submit"
              disabled={pending}
            >
              {pending ? t.pending : t.sendMessage}
            </button>
          </form>
        )}
        <div className="public-action-links">
          <Link
            href={`/w/${weddingSlug}/rsvp?token=${encodeURIComponent(token)}`}
          >
            {t.rsvpTitle}
          </Link>
          <Link href={invitationHref}>{t.back}</Link>
        </div>
      </section>
    </main>
  );
}
