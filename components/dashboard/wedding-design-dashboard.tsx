"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { selectTemplateAction } from "@/app/dashboard/actions";
import type { ThemeConfig } from "@/lib/validation";
import { useDashboardLanguage } from "./dashboard-language";

type Template = {
  id: string;
  slug: string;
  name: string;
  description: string;
  theme: ThemeConfig;
};

const localizedTemplates: Record<
  string,
  { name: string; descriptionEn: string; descriptionMy: string }
> = {
  "everlasting-ivory": {
    name: "Everlasting Ivory",
    descriptionEn:
      "Soft ivory, rosewood accents, and a quiet editorial rhythm.",
    descriptionMy:
      "နွေးထွေးသော ဆင်စွယ်ရောင်နှင့် rosewood အရောင်တို့ဖြင့် ငြိမ်သက်သပ်ရပ်သော ဒီဇိုင်း။",
  },
  "garden-of-dreams": {
    name: "Garden of Dreams",
    descriptionEn: "Botanical greens and a gentle, organic sense of movement.",
    descriptionMy:
      "ဥယျာဉ်စိမ်းရောင်များနှင့် သဘာဝဆန်သော လှုပ်ရှားမှုများပါဝင်သည့် ဒီဇိုင်း။",
  },
  "champagne-cinema": {
    name: "Champagne Cinema",
    descriptionEn: "A cinematic evening mood with warm champagne details.",
    descriptionMy:
      "ရှန်ပိန်ရောင်အသေးစိတ်များဖြင့် ညနေခင်းရုပ်ရှင်ဆန်သော အငွေ့အသက်။",
  },
  "rose-atelier": {
    name: "Rose Atelier",
    descriptionEn:
      "Blush tones, intimate layouts, and romantic serif typography.",
    descriptionMy:
      "ပန်းနုရောင်သန်းသော အရောင်များနှင့် ရိုမန်တစ်စာလုံးပုံစံပါဝင်သည့် ဒီဇိုင်း။",
  },
  "moonlit-nocturne": {
    name: "Moonlit Nocturne",
    descriptionEn: "A dramatic night palette with refined contrast.",
    descriptionMy: "ညအမှောင်ရောင်စဉ်နှင့် သိမ်မွေ့သော အလင်းအမှောင်ကွဲပြားမှု။",
  },
  "myanmar-heritage": {
    name: "Myanmar Heritage",
    descriptionEn: "Warm lacquer-inspired colors and graceful movement.",
    descriptionMy: "ယွန်းထည်အရောင်နွေးများနှင့် လှပသိမ်မွေ့သော လှုပ်ရှားမှု။",
  },
};

const copy = {
  en: {
    title: "Choose your invitation design",
    intro:
      "Each design changes the visual presentation while keeping your wedding content independent.",
    back: "Wedding details",
    preview: "Preview website",
    selected: "Current design",
    choose: "Use this design",
    saved: "Your design has been updated.",
    viewOnly:
      "You have view-only access. Ask an owner or editor to change the design.",
    planRequired:
      "Your current plan does not include that design. Choose an available design for your plan.",
    unavailable: "No active public designs are available yet.",
    swatches: "Palette",
    font: "Typography",
    motion: "Motion",
    editorial: "Editorial",
    romantic: "Romantic",
    classic: "Classic",
    organic: "Organic",
    cinematic: "Cinematic",
    ivory: "Ivory",
    garden: "Garden",
    cinema: "Champagne cinema",
    blush: "Blush",
    midnight: "Midnight",
    heritage: "Myanmar heritage",
  },
  my: {
    title: "ဖိတ်စာဒီဇိုင်း ရွေးချယ်ရန်",
    intro:
      "ဒီဇိုင်းတစ်ခုစီသည် မင်္ဂလာအကြောင်းအရာကို မပြောင်းလဲဘဲ မြင်ကွင်းပုံစံကို ပြောင်းလဲပေးပါသည်။",
    back: "မင်္ဂလာအသေးစိတ်",
    preview: "ဝက်ဘ်ဆိုက် အစမ်းကြည့်ရန်",
    selected: "လက်ရှိဒီဇိုင်း",
    choose: "ဤဒီဇိုင်းကို အသုံးပြုရန်",
    saved: "ဒီဇိုင်းကို ပြင်ဆင်ပြီးပါပြီ။",
    viewOnly:
      "ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။ ဒီဇိုင်းပြင်ရန် ပိုင်ရှင် သို့မဟုတ် တည်းဖြတ်သူကို ဆက်သွယ်ပါ။",
    planRequired:
      "သင့်အစီအစဉ်တွင် ဤဒီဇိုင်း မပါဝင်ပါ။ သင့်အစီအစဉ်တွင် ပါဝင်သော ဒီဇိုင်းကို ရွေးပါ။",
    unavailable: "အသုံးပြုနိုင်သော အများမြင်ဒီဇိုင်း မရှိသေးပါ။",
    swatches: "အရောင်",
    font: "စာလုံးပုံစံ",
    motion: "လှုပ်ရှားမှု",
    editorial: "အယ်ဒီတာဒီဇိုင်း",
    romantic: "ရိုမန်တစ်",
    classic: "ဂန္ထဝင်",
    organic: "သဘာဝဆန်သော",
    cinematic: "ရုပ်ရှင်ဆန်သော",
    ivory: "ဆင်စွယ်ရောင်",
    garden: "ဥယျာဉ်",
    cinema: "ရှန်ပိန်ရုပ်ရှင်ဆန်သော",
    blush: "ပန်းနု",
    midnight: "ညအမှောင်",
    heritage: "မြန်မာ့အမွေအနှစ်",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingDesignDashboard({
  weddingId,
  slug,
  selectedTemplateId,
  templates,
  canEdit,
  saved,
  planRequired,
}: {
  weddingId: string;
  slug: string;
  selectedTemplateId: string | null;
  templates: Template[];
  canEdit: boolean;
  saved: boolean;
  planRequired: boolean;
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
            {t.preview}
          </Link>
        </div>
      </div>
      {saved && (
        <p className="form-message form-message--success" role="status">
          {t.saved}
        </p>
      )}
      {planRequired && (
        <p className="form-message form-message--error" role="alert">
          {t.planRequired}
        </p>
      )}
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      {templates.length === 0 ? (
        <p className="empty-state" role="status">
          {t.unavailable}
        </p>
      ) : (
        <div className="template-grid">
          {templates.map((template) => {
            const copyForTemplate = localizedTemplates[template.slug] ?? {
              name: template.name,
              descriptionEn: template.description,
              descriptionMy: template.description,
            };
            const selected = template.id === selectedTemplateId;
            return (
              <article
                className={`template-card theme-${template.theme.palette}`}
                key={template.id}
              >
                <div
                  className={`template-swatch template-swatch--${template.theme.palette}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="eyebrow">
                    {selected ? t.selected : t[template.theme.palette]}
                  </p>
                  <h2>{copyForTemplate.name}</h2>
                  <p>
                    {language === "my"
                      ? copyForTemplate.descriptionMy
                      : copyForTemplate.descriptionEn}
                  </p>
                  <p className="template-meta">
                    {t.swatches}: {t[template.theme.palette]} · {t.font}:{" "}
                    {t[template.theme.font]} · {t.motion}:{" "}
                    {t[template.theme.motion]}
                  </p>
                </div>
                {canEdit && !selected && (
                  <form action={selectTemplateAction}>
                    <input type="hidden" name="wedding_id" value={weddingId} />
                    <input
                      type="hidden"
                      name="template_id"
                      value={template.id}
                    />
                    <Button className="dashboard-button" type="submit">
                      {t.choose}
                    </Button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
