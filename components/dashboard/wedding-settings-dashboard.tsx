"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { updateWeddingPrivacyAction } from "@/app/dashboard/actions";
import { useDashboardLanguage } from "./dashboard-language";

const copy = {
  en: {
    title: "Wedding settings",
    intro:
      "Control whether the wedding website is visible to everyone or only to invited guests.",
    back: "Wedding details",
    privacy: "Website privacy",
    public: "Public",
    publicNote: "Anyone can visit the published website.",
    inviteOnly: "Invitation only",
    inviteOnlyNote:
      "The public website is hidden; guests continue through their private invitation links.",
    save: "Save privacy",
    viewOnly: "You have view-only access to this wedding.",
    saved: "Your privacy setting has been saved.",
  },
  my: {
    title: "မင်္ဂလာဝက်ဘ်ဆိုက် ဆက်တင်များ",
    intro:
      "မင်္ဂလာဝက်ဘ်ဆိုက်ကို လူတိုင်းမြင်နိုင်ရန် သို့မဟုတ် ဖိတ်ကြားထားသူများသာ မြင်နိုင်ရန် သတ်မှတ်ပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    privacy: "ဝက်ဘ်ဆိုက် မြင်နိုင်မှု",
    public: "အများမြင်",
    publicNote: "ထုတ်ဝေထားသော ဝက်ဘ်ဆိုက်ကို မည်သူမဆို ဝင်ကြည့်နိုင်ပါသည်။",
    inviteOnly: "ဖိတ်စာရှိသူများသာ",
    inviteOnlyNote:
      "အများမြင်ဝက်ဘ်ဆိုက်ကို ဝှက်ထားပြီး ကိုယ်ပိုင်ဖိတ်စာလင့်ခ်ဖြင့် ဆက်လက်ဝင်နိုင်ပါသည်။",
    save: "မြင်နိုင်မှု သိမ်းရန်",
    viewOnly: "ဤမင်္ဂလာဝက်ဘ်ဆိုက်ကို ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။",
    saved: "မြင်နိုင်မှုဆက်တင်ကို သိမ်းဆည်းပြီးပါပြီ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingSettingsDashboard({
  weddingId,
  slug,
  privacy,
  canEdit,
  saved,
}: {
  weddingId: string;
  slug: string;
  privacy: "public" | "invite_only";
  canEdit: boolean;
  saved: boolean;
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
      {saved && (
        <p className="form-message form-message--success" role="status">
          {t.saved}
        </p>
      )}
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      <form className="editor-form" action={updateWeddingPrivacyAction}>
        <input type="hidden" name="wedding_id" value={weddingId} />
        <fieldset disabled={!canEdit}>
          <legend>{t.privacy}</legend>
          <label className="privacy-choice">
            <input
              type="radio"
              name="privacy"
              value="public"
              defaultChecked={privacy === "public"}
            />
            <span>
              <strong>{t.public}</strong>
              <small>{t.publicNote}</small>
            </span>
          </label>
          <label className="privacy-choice">
            <input
              type="radio"
              name="privacy"
              value="invite_only"
              defaultChecked={privacy === "invite_only"}
            />
            <span>
              <strong>{t.inviteOnly}</strong>
              <small>{t.inviteOnlyNote}</small>
            </span>
          </label>
        </fieldset>
        {canEdit && (
          <Button className="dashboard-button" type="submit">
            {t.save}
          </Button>
        )}
      </form>
    </>
  );
}
