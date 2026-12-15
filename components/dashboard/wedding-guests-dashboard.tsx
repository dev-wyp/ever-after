"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import { createGuestInvitationAction } from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type Guest = Pick<
  Database["public"]["Tables"]["guests"]["Row"],
  | "id"
  | "name_en"
  | "name_my"
  | "email"
  | "phone"
  | "group_name"
  | "max_attendees"
  | "invitation_status"
>;

type Rsvp = Pick<
  Database["public"]["Tables"]["rsvp_responses"]["Row"],
  | "guest_id"
  | "is_attending"
  | "attendee_count"
  | "dietary_notes"
  | "responded_at"
>;

const initialState = { status: "idle" as const };

const copy = {
  en: {
    title: "Guest list & RSVPs",
    intro: "Invite your guests and keep track of their replies.",
    back: "Wedding details",
    guests: "Guests",
    attending: "Attending",
    declined: "Declined",
    awaiting: "Awaiting response",
    addTitle: "Create a guest invitation",
    addIntro:
      "The private invitation link is shown once after the guest is created. Share it directly with them.",
    nameEn: "Guest name — English",
    nameMy: "Guest name — Myanmar",
    email: "Email (optional)",
    phone: "Phone (optional)",
    group: "Group or household",
    attendees: "Maximum attendees",
    create: "Create invitation",
    creating: "Creating…",
    roster: "Guest roster",
    noGuests: "No guests have been added yet.",
    guest: "Guest",
    reply: "RSVP",
    statusPending: "Awaiting",
    statusYes: "Attending",
    statusNo: "Declined",
    count: "attendees",
    dietary: "Dietary notes",
    invitation: "Private invitation link",
    created:
      "Invitation created. Copy this private link and share it with the guest.",
    viewOnly:
      "You have view-only access. Ask an owner or editor to create invitations.",
    validation: "Check the guest details and try again.",
    guest_exists: "A guest with that email is already on this wedding.",
    guest_limit: "This wedding has reached its guest limit.",
    entitlement_required: "This wedding has no active guest entitlement.",
    guest_create_failed:
      "The invitation could not be created. Please try again.",
  },
  my: {
    title: "ဧည့်သည်စာရင်းနှင့် တုံ့ပြန်ချက်များ",
    intro: "ဧည့်သည်များကို ဖိတ်ကြားပြီး ၎င်းတို့၏ တုံ့ပြန်ချက်များကို စီမံပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    guests: "ဧည့်သည်များ",
    attending: "တက်ရောက်မည်",
    declined: "မတက်ရောက်ပါ",
    awaiting: "တုံ့ပြန်ချက် စောင့်ဆိုင်းနေသည်",
    addTitle: "ဧည့်သည်ဖိတ်စာ ဖန်တီးရန်",
    addIntro:
      "ဧည့်သည်ထည့်ပြီးနောက် ကိုယ်ပိုင်ဖိတ်စာလင့်ခ်ကို တစ်ကြိမ်သာ ပြသပါမည်။ ဧည့်သည်ထံ တိုက်ရိုက်မျှဝေပါ။",
    nameEn: "ဧည့်သည်အမည် — အင်္ဂလိပ်",
    nameMy: "ဧည့်သည်အမည် — မြန်မာ",
    email: "အီးမေးလ် (မဖြည့်လည်းရသည်)",
    phone: "ဖုန်း (မဖြည့်လည်းရသည်)",
    group: "မိသားစု သို့မဟုတ် အုပ်စု",
    attendees: "တက်ရောက်နိုင်သူ အများဆုံးဦးရေ",
    create: "ဖိတ်စာဖန်တီးရန်",
    creating: "ဖန်တီးနေပါသည်…",
    roster: "ဧည့်သည်စာရင်း",
    noGuests: "ဧည့်သည်မထည့်ရသေးပါ။",
    guest: "ဧည့်သည်",
    reply: "တုံ့ပြန်ချက်",
    statusPending: "စောင့်ဆိုင်းနေသည်",
    statusYes: "တက်ရောက်မည်",
    statusNo: "မတက်ရောက်ပါ",
    count: "ဦးရေ",
    dietary: "အစားအသောက် မှတ်ချက်",
    invitation: "ကိုယ်ပိုင်ဖိတ်စာလင့်ခ်",
    created:
      "ဖိတ်စာဖန်တီးပြီးပါပြီ။ ဤကိုယ်ပိုင်လင့်ခ်ကို ကူးယူပြီး ဧည့်သည်ထံ မျှဝေပါ။",
    viewOnly:
      "ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။ ဖိတ်စာဖန်တီးရန် ပိုင်ရှင် သို့မဟုတ် တည်းဖြတ်သူကို ဆက်သွယ်ပါ။",
    validation: "ဧည့်သည်အချက်အလက်များကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    guest_exists: "ဤအီးမေးလ်ဖြင့် ဧည့်သည်ကို ထည့်သွင်းပြီးပါပြီ။",
    guest_limit: "ဤမင်္ဂလာအတွက် ဧည့်သည်အရေအတွက် ကန့်သတ်ချက် ပြည့်သွားပါပြီ။",
    entitlement_required:
      "ဤမင်္ဂလာတွင် အသုံးပြုနိုင်သော ဧည့်သည်အစီအစဉ် မရှိပါ။",
    guest_create_failed: "ဖိတ်စာဖန်တီး၍မရပါ။ ထပ်မံကြိုးစားပါ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function GuestInvitationForm({
  weddingId,
  canEdit,
}: {
  weddingId: string;
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    createGuestInvitationAction,
    initialState,
  );

  return (
    <section className="dashboard-panel">
      <h2>{t.addTitle}</h2>
      <p className="dashboard-intro">{t.addIntro}</p>
      {state.status === "success" && state.value && (
        <div className="form-message form-message--success" role="status">
          <p>{t.created}</p>
          <label>
            {t.invitation}
            <input readOnly value={state.value} />
          </label>
          <Link
            className="dashboard-link-button"
            href={state.value}
            target="_blank"
            rel="noreferrer"
          >
            {state.value}
          </Link>
        </div>
      )}
      {state.status === "error" && (
        <p className="form-message form-message--error" role="alert">
          {messages[state.code ?? "validation"] ?? t.validation}
        </p>
      )}
      <form className="editor-form" action={formAction}>
        <input type="hidden" name="wedding_id" value={weddingId} />
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.addTitle}</legend>
          <label>
            {t.nameEn}
            <input name="name_en" maxLength={120} required />
          </label>
          <label>
            {t.nameMy}
            <input name="name_my" maxLength={120} />
          </label>
          <label>
            {t.email}
            <input name="email" type="email" maxLength={320} />
          </label>
          <label>
            {t.phone}
            <input name="phone" type="tel" maxLength={40} />
          </label>
          <label>
            {t.group}
            <input name="group_name" maxLength={80} />
          </label>
          <label>
            {t.attendees}
            <input
              name="max_attendees"
              type="number"
              min={1}
              max={20}
              defaultValue={1}
              required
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
              {pending ? t.creating : t.create}
            </Button>
          </div>
        )}
      </form>
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
    </section>
  );
}

export function WeddingGuestsDashboard({
  weddingId,
  slug,
  guests,
  responses,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  guests: Guest[];
  responses: Rsvp[];
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const responseByGuest = new Map(
    responses.map((response) => [response.guest_id, response]),
  );
  const attending = responses.filter(
    (response) => response.is_attending,
  ).length;
  const declined = responses.filter(
    (response) => !response.is_attending,
  ).length;

  return (
    <>
      <div className="dashboard-toolbar">
        <div>
          <h1>{t.title}</h1>
          <p className="dashboard-intro">{t.intro}</p>
        </div>
        <div className="editor-actions">
          <Link
            className="dashboard-link-button"
            href={`/dashboard/weddings/${weddingId}/details`}
          >
            {t.back}
          </Link>
          <Link
            className="dashboard-link-button"
            href={`/w/${slug}`}
            target="_blank"
            rel="noreferrer"
          >
            {slug}
          </Link>
        </div>
      </div>

      <div className="dashboard-cards">
        <article className="dashboard-card">
          <span className="stat-label">{t.guests}</span>
          <strong className="stat-value">{guests.length}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.attending}</span>
          <strong className="stat-value">{attending}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.declined}</span>
          <strong className="stat-value">{declined}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.awaiting}</span>
          <strong className="stat-value">
            {guests.length - responses.length}
          </strong>
        </article>
      </div>

      <section className="dashboard-section">
        <h2>{t.roster}</h2>
        {guests.length === 0 ? (
          <p className="empty-state" role="status">
            {t.noGuests}
          </p>
        ) : (
          <div className="wedding-list">
            {guests.map((guest) => {
              const response = responseByGuest.get(guest.id);
              const status = !response
                ? t.statusPending
                : response.is_attending
                  ? t.statusYes
                  : t.statusNo;
              return (
                <article className="wedding-row" key={guest.id}>
                  <div>
                    <h3>
                      {language === "my" && guest.name_my
                        ? guest.name_my
                        : guest.name_en}
                    </h3>
                    <p>
                      {[guest.group_name, guest.email, guest.phone]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <span
                      className={`status-pill${response?.is_attending ? " status-pill--published" : ""}`}
                    >
                      {status}
                    </span>
                    {response && (
                      <p>
                        {response.attendee_count} {t.count}
                        {response.dietary_notes &&
                          ` · ${t.dietary}: ${response.dietary_notes}`}
                      </p>
                    )}
                  </div>
                  <span className="stat-label">
                    {t.guest}: {guest.max_attendees}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <GuestInvitationForm weddingId={weddingId} canEdit={canEdit} />
    </>
  );
}
