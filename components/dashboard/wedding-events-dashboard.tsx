"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import {
  deleteWeddingEventAction,
  saveWeddingEventAction,
} from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type Event = Pick<
  Database["public"]["Tables"]["wedding_events"]["Row"],
  | "id"
  | "title_en"
  | "title_my"
  | "description_en"
  | "description_my"
  | "starts_at"
  | "ends_at"
  | "venue_name_en"
  | "venue_name_my"
  | "address"
  | "directions_url"
  | "sort_order"
> & { starts_at_local: string; ends_at_local: string };

const initialState = { status: "idle" as const };

const copy = {
  en: {
    title: "Wedding day & events",
    intro: "Build a clear schedule in both languages for your guests.",
    back: "Wedding details",
    add: "Add an event",
    edit: "Event details",
    titleEn: "Event title — English",
    titleMy: "Event title — Myanmar",
    descriptionEn: "Description — English",
    descriptionMy: "Description — Myanmar",
    starts: "Starts",
    ends: "Ends (optional)",
    venueEn: "Venue — English",
    venueMy: "Venue — Myanmar",
    address: "Address",
    directions: "Directions URL (HTTPS)",
    order: "Display order",
    save: "Save event",
    saving: "Saving…",
    remove: "Remove event",
    empty: "No events have been added.",
    viewOnly: "You have view-only access to this wedding.",
    validation: "Check each field and try again.",
    invalid_datetime: "The selected time is invalid for this time zone.",
    save_failed: "The event could not be saved.",
    wedding_unavailable: "This wedding is unavailable to your account.",
    event_saved: "Event saved.",
  },
  my: {
    title: "မင်္ဂလာနေ့နှင့် အစီအစဉ်များ",
    intro: "ဧည့်သည်များအတွက် အစီအစဉ်ကို ဘာသာစကားနှစ်မျိုးဖြင့် ပြင်ဆင်ပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    add: "အစီအစဉ် ထည့်ရန်",
    edit: "အစီအစဉ်အသေးစိတ်",
    titleEn: "အစီအစဉ်ခေါင်းစဉ် — အင်္ဂလိပ်",
    titleMy: "အစီအစဉ်ခေါင်းစဉ် — မြန်မာ",
    descriptionEn: "ဖော်ပြချက် — အင်္ဂလိပ်",
    descriptionMy: "ဖော်ပြချက် — မြန်မာ",
    starts: "စတင်ချိန်",
    ends: "ပြီးဆုံးချိန် (မဖြည့်လည်းရသည်)",
    venueEn: "နေရာ — အင်္ဂလိပ်",
    venueMy: "နေရာ — မြန်မာ",
    address: "လိပ်စာ",
    directions: "လမ်းညွှန် URL (HTTPS)",
    order: "ပြသမည့်အစီအစဉ်",
    save: "အစီအစဉ် သိမ်းရန်",
    saving: "သိမ်းဆည်းနေပါသည်…",
    remove: "အစီအစဉ် ဖယ်ရှားရန်",
    empty: "အစီအစဉ် မထည့်ရသေးပါ။",
    viewOnly: "ဤမင်္ဂလာဝက်ဘ်ဆိုက်ကို ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။",
    validation: "အချက်အလက်များကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    invalid_datetime: "ရွေးချယ်ထားသောအချိန်သည် ဤအချိန်ဇုန်အတွက် မမှန်ကန်ပါ။",
    save_failed: "အစီအစဉ်ကို သိမ်း၍မရပါ။",
    wedding_unavailable: "သင့်အကောင့်မှ ဤမင်္ဂလာကို အသုံးပြု၍မရပါ။",
    event_saved: "အစီအစဉ်ကို သိမ်းဆည်းပြီးပါပြီ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function EventForm({
  weddingId,
  timezone,
  event,
  canEdit,
}: {
  weddingId: string;
  timezone: string;
  event?: Event;
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    saveWeddingEventAction,
    initialState,
  );

  return (
    <section className="dashboard-panel event-editor">
      <h2>{event?.title_en || t.add}</h2>
      {state.status === "success" && (
        <p className="form-message form-message--success" role="status">
          {t.event_saved}
        </p>
      )}
      {state.status === "error" && (
        <p className="form-message form-message--error" role="alert">
          {messages[state.code ?? "validation"] ?? t.validation}
        </p>
      )}
      <form className="editor-form" action={formAction}>
        <input type="hidden" name="wedding_id" value={weddingId} />
        <input type="hidden" name="event_id" value={event?.id ?? ""} />
        <input type="hidden" name="timezone" value={timezone} />
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.edit}</legend>
          <label>
            {t.titleEn}
            <input
              name="title_en"
              defaultValue={event?.title_en}
              maxLength={120}
              required
            />
          </label>
          <label>
            {t.titleMy}
            <input
              name="title_my"
              defaultValue={event?.title_my}
              maxLength={120}
            />
          </label>
          <label>
            {t.descriptionEn}
            <textarea
              name="description_en"
              defaultValue={event?.description_en}
              maxLength={1200}
            />
          </label>
          <label>
            {t.descriptionMy}
            <textarea
              name="description_my"
              defaultValue={event?.description_my}
              maxLength={1200}
            />
          </label>
          <label>
            {t.starts}
            <input
              name="starts_at"
              type="datetime-local"
              defaultValue={event?.starts_at_local}
              required
            />
          </label>
          <label>
            {t.ends}
            <input
              name="ends_at"
              type="datetime-local"
              defaultValue={event?.ends_at_local}
            />
          </label>
          <label>
            {t.venueEn}
            <input
              name="venue_name_en"
              defaultValue={event?.venue_name_en}
              maxLength={160}
            />
          </label>
          <label>
            {t.venueMy}
            <input
              name="venue_name_my"
              defaultValue={event?.venue_name_my}
              maxLength={160}
            />
          </label>
          <label className="full-width">
            {t.address}
            <input
              name="address"
              defaultValue={event?.address}
              maxLength={500}
            />
          </label>
          <label className="full-width">
            {t.directions}
            <input
              name="directions_url"
              type="url"
              defaultValue={event?.directions_url}
              maxLength={2048}
            />
          </label>
          <label>
            {t.order}
            <input
              name="sort_order"
              type="number"
              min={0}
              max={1000}
              defaultValue={event?.sort_order ?? 0}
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
              {pending ? t.saving : t.save}
            </Button>
          </div>
        )}
      </form>
      {canEdit && event && (
        <form action={deleteWeddingEventAction}>
          <input type="hidden" name="wedding_id" value={weddingId} />
          <input type="hidden" name="event_id" value={event.id} />
          <Button className="dashboard-link-button" type="submit">
            {t.remove}
          </Button>
        </form>
      )}
    </section>
  );
}

export function WeddingEventsDashboard({
  weddingId,
  slug,
  timezone,
  events,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  timezone: string;
  events: Event[];
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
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
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      {events.length === 0 && (
        <p className="empty-state" role="status">
          {t.empty}
        </p>
      )}
      {events.map((event) => (
        <EventForm
          key={event.id}
          weddingId={weddingId}
          timezone={timezone}
          event={event}
          canEdit={canEdit}
        />
      ))}
      {canEdit && (
        <EventForm
          weddingId={weddingId}
          timezone={timezone}
          canEdit={canEdit}
        />
      )}
    </>
  );
}
