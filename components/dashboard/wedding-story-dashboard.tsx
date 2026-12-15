"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import { saveWeddingStoryAction } from "@/app/dashboard/actions";
import { useDashboardLanguage } from "./dashboard-language";

const initialState = { status: "idle" as const };

const copy = {
  en: {
    title: "Your love story",
    intro:
      "Share a little of your journey in each language. Your copy remains independent.",
    back: "Wedding details",
    english: "English story",
    myanmar: "Myanmar story",
    heading: "Section heading",
    body: "Story",
    save: "Save story",
    saving: "Saving…",
    saved: "Your story has been saved.",
    viewOnly: "You have view-only access to this wedding.",
    validation: "Complete each field and try again.",
    save_failed: "The story could not be saved.",
  },
  my: {
    title: "သင့်တို့၏ ချစ်ဇာတ်လမ်း",
    intro:
      "ခရီးလမ်းလေးကို ဘာသာစကားတစ်ခုစီဖြင့် ရေးသားပါ။ ဘာသာပြန်အလိုအလျောက် မလုပ်ပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    english: "အင်္ဂလိပ်ဇာတ်လမ်း",
    myanmar: "မြန်မာဇာတ်လမ်း",
    heading: "ခေါင်းစဉ်",
    body: "ဇာတ်လမ်း",
    save: "ဇာတ်လမ်း သိမ်းရန်",
    saving: "သိမ်းဆည်းနေပါသည်…",
    saved: "ဇာတ်လမ်းကို သိမ်းဆည်းပြီးပါပြီ။",
    viewOnly: "ဤမင်္ဂလာဝက်ဘ်ဆိုက်ကို ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။",
    validation: "အကွက်တစ်ခုစီကို ဖြည့်ပြီး ထပ်ကြိုးစားပါ။",
    save_failed: "ဇာတ်လမ်းကို သိမ်း၍မရပါ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingStoryDashboard({
  weddingId,
  slug,
  titleEn,
  titleMy,
  bodyEn,
  bodyMy,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  titleEn: string;
  titleMy: string;
  bodyEn: string;
  bodyMy: string;
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    saveWeddingStoryAction,
    initialState,
  );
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
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      <form className="editor-form" action={formAction}>
        <input type="hidden" name="wedding_id" value={weddingId} />
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.english}</legend>
          <label>
            {t.heading}
            <input
              name="story_title_en"
              defaultValue={titleEn}
              maxLength={160}
              required
            />
          </label>
          <label className="full-width">
            {t.body}
            <textarea
              name="story_body_en"
              defaultValue={bodyEn}
              maxLength={3000}
              required
            />
          </label>
        </fieldset>
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.myanmar}</legend>
          <label>
            {t.heading}
            <input
              name="story_title_my"
              defaultValue={titleMy}
              maxLength={160}
              required
            />
          </label>
          <label className="full-width">
            {t.body}
            <textarea
              name="story_body_my"
              defaultValue={bodyMy}
              maxLength={3000}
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
    </>
  );
}
