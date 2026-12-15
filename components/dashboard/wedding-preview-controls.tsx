"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import {
  publishWeddingAction,
  unpublishWeddingAction,
} from "@/app/dashboard/actions";
import { useDashboardLanguage } from "./dashboard-language";

const copy = {
  en: {
    title: "Preview and publishing",
    published: "This wedding is published.",
    draft: "This wedding is a draft and is not visible to guests.",
    publicLink: "Open the public website",
    publish: "Publish wedding website",
    unpublish: "Unpublish website",
    details: "Edit wedding details",
    viewOnly:
      "You have view-only access. Ask an owner or editor to publish changes.",
    note: "Publishing requires the wedding date and complete English and Myanmar invitation copy.",
  },
  my: {
    title: "အစမ်းကြည့်ရန်နှင့် ထုတ်ဝေရန်",
    published: "ဤမင်္ဂလာဝက်ဘ်ဆိုက်ကို ထုတ်ဝေထားပါသည်။",
    draft: "ဤဝက်ဘ်ဆိုက်သည် မူကြမ်းဖြစ်ပြီး ဧည့်သည်များ မမြင်နိုင်သေးပါ။",
    publicLink: "အများမြင် ဝက်ဘ်ဆိုက်ကို ဖွင့်ရန်",
    publish: "မင်္ဂလာဝက်ဘ်ဆိုက် ထုတ်ဝေရန်",
    unpublish: "ဝက်ဘ်ဆိုက်ကို ပြန်ပိတ်ရန်",
    details: "မင်္ဂလာအသေးစိတ် ပြင်ဆင်ရန်",
    viewOnly:
      "ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။ ပြင်ဆင်ရန် ပိုင်ရှင် သို့မဟုတ် တည်းဖြတ်သူကို ဆက်သွယ်ပါ။",
    note: "ထုတ်ဝေရန် မင်္ဂလာနေ့နှင့် အင်္ဂလိပ်၊ မြန်မာဖိတ်စာအပြည့်အစုံ လိုအပ်ပါသည်။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingPreviewControls({
  weddingId,
  slug,
  coupleNames,
  published,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  coupleNames: string;
  published: boolean;
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];

  return (
    <>
      <div className="dashboard-toolbar">
        <div>
          <p className="eyebrow">{t.title}</p>
          <h1>{coupleNames}</h1>
          <p className="dashboard-intro">{published ? t.published : t.draft}</p>
        </div>
        <Link
          className="dashboard-link-button"
          href={`/dashboard/weddings/${weddingId}/details`}
        >
          {t.details}
        </Link>
      </div>
      <section className="dashboard-card publish-panel">
        <p>{t.note}</p>
        {published && (
          <Link
            className="dashboard-link-button"
            href={`/w/${slug}`}
            target="_blank"
            rel="noreferrer"
          >
            {t.publicLink}
          </Link>
        )}
        {canEdit ? (
          <form
            action={published ? unpublishWeddingAction : publishWeddingAction}
          >
            <input type="hidden" name="wedding_id" value={weddingId} />
            <Button className="dashboard-button" type="submit">
              {published ? t.unpublish : t.publish}
            </Button>
          </form>
        ) : (
          <p className="form-message" role="status">
            {t.viewOnly}
          </p>
        )}
      </section>
    </>
  );
}
