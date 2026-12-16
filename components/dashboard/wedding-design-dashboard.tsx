"use client";

import Button from "@mui/material/Button";
import Image from "next/image";
import Link from "next/link";
import { selectTemplateAction } from "@/app/dashboard/actions";
import type { ThemeConfig } from "@/lib/validation";
import type { Database, Json } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";
import { useState } from "react";

type PreviewEvent = Pick<
  Database["public"]["Tables"]["wedding_events"]["Row"],
  "title_en" | "title_my" | "venue_name_en" | "venue_name_my" | "starts_at"
>;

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
  "velvet-vow": {
    name: "Velvet Vow",
    descriptionEn:
      "A deep-wine palette, satin ribbon accents, and a dramatic original reveal.",
    descriptionMy:
      "နက်ရှိုင်းသော ဝိုင်နီအရောင်၊ ပိုးဖဲကြိုးအလှဆင်မှုနှင့် ထူးခြားသောဖွင့်လှစ်မှု။",
  },
  "silk-ribbon": {
    name: "Silk Ribbon",
    descriptionEn:
      "A white invitation with wine-red script, a satin ribbon, and an opening card.",
    descriptionMy:
      "ဝိုင်နီလက်ရေး၊ ပိုးဖဲကြိုးနှင့် ဖွင့်လှစ်ကတ်ပါသော အဖြူရောင်ဖိတ်စာ။",
  },
};

const copy = {
  en: {
    title: "Choose your invitation design",
    intro:
      "Each design changes the visual presentation while keeping your wedding content independent.",
    collection: "The design collection",
    browseTitle: "Find the style that feels like you.",
    browseIntro:
      "Explore a considered collection of invitation designs. Preview your own details, then choose the one that feels right.",
    filterLabel: "Filter designs by palette",
    allDesigns: "All designs",
    designs: "designs",
    artworkKicker: "Together, always",
    back: "Wedding details",
    preview: "Preview website",
    previewDesign: "Preview this design",
    previewMode: "Preview size",
    desktop: "Desktop",
    mobile: "Mobile",
    previewDate: "Wedding day",
    previewStory: "A note from the couple",
    previewEvent: "A day made for remembering",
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
    ribbon: "Velvet Vow",
    silk: "Silk Ribbon",
  },
  my: {
    title: "ဖိတ်စာဒီဇိုင်း ရွေးချယ်ရန်",
    intro:
      "ဒီဇိုင်းတစ်ခုစီသည် မင်္ဂလာအကြောင်းအရာကို မပြောင်းလဲဘဲ မြင်ကွင်းပုံစံကို ပြောင်းလဲပေးပါသည်။",
    collection: "ဒီဇိုင်းစုစည်းမှု",
    browseTitle: "သင်နှင့်လိုက်ဖက်သော ဒီဇိုင်းကို ရွေးချယ်ပါ။",
    browseIntro:
      "ဖိတ်စာဒီဇိုင်းများကို လေ့လာကြည့်ရှုပါ။ သင့်မင်္ဂလာအချက်အလက်များဖြင့် အစမ်းကြည့်ပြီး နှစ်သက်ရာကို ရွေးချယ်ပါ။",
    filterLabel: "အရောင်အလိုက် ဒီဇိုင်းစစ်ထုတ်ရန်",
    allDesigns: "ဒီဇိုင်းအားလုံး",
    designs: "ဒီဇိုင်း",
    artworkKicker: "ထာဝရအတူတကွ",
    back: "မင်္ဂလာအသေးစိတ်",
    preview: "ဝက်ဘ်ဆိုက် အစမ်းကြည့်ရန်",
    previewDesign: "ဤဒီဇိုင်းကို အစမ်းကြည့်ရန်",
    previewMode: "အစမ်းကြည့် အရွယ်အစား",
    desktop: "ကွန်ပျူတာ",
    mobile: "မိုဘိုင်း",
    previewDate: "မင်္ဂလာနေ့",
    previewStory: "ဇနီးမောင်နှံထံမှ စာတို",
    previewEvent: "အမှတ်တရဖြစ်မည့် နေ့ရက်လေး",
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
    ribbon: "ကတ္တီပါဝိုင်နီ",
    silk: "ပိုးဖဲကြိုး",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingDesignDashboard({
  weddingId,
  slug,
  contentEn,
  contentMy,
  weddingDate,
  timezone,
  coverImage,
  event,
  selectedTemplateId,
  templates,
  canEdit,
  saved,
  planRequired,
}: {
  weddingId: string;
  slug: string;
  contentEn: Json;
  contentMy: Json;
  weddingDate: string | null;
  timezone: string;
  coverImage: string | null;
  event: PreviewEvent | null;
  selectedTemplateId: string | null;
  templates: Template[];
  canEdit: boolean;
  saved: boolean;
  planRequired: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const [previewTemplateId, setPreviewTemplateId] = useState(
    selectedTemplateId ?? templates[0]?.id ?? "",
  );
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [activePalette, setActivePalette] = useState<
    ThemeConfig["palette"] | "all"
  >("all");
  const previewTemplate =
    templates.find((template) => template.id === previewTemplateId) ??
    templates[0];
  const palettes = [
    ...new Set(templates.map((template) => template.theme.palette)),
  ];
  const visibleTemplates =
    activePalette === "all"
      ? templates
      : templates.filter(
          (template) => template.theme.palette === activePalette,
        );
  const previewTemplateCopy = previewTemplate
    ? (localizedTemplates[previewTemplate.slug] ?? {
        name: previewTemplate.name,
        descriptionEn: previewTemplate.description,
        descriptionMy: previewTemplate.description,
      })
    : null;
  const weddingContent = language === "my" ? contentMy : contentEn;
  const contentValue = (key: string) => {
    if (
      typeof weddingContent !== "object" ||
      weddingContent === null ||
      Array.isArray(weddingContent)
    ) {
      return "";
    }
    const value = weddingContent[key];
    return typeof value === "string" ? value : "";
  };
  const coupleNames =
    contentValue("couple_names") ||
    (language === "my" ? "မင်္ဂလာဇနီးမောင်နှံ" : "The happy couple");
  const invitationCopy = contentValue("invitation");
  const formattedWeddingDate = weddingDate
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        dateStyle: "long",
        timeZone: timezone,
      }).format(new Date(weddingDate))
    : t.previewDate;
  const eventTitle =
    language === "my" ? event?.title_my || event?.title_en : event?.title_en;
  const eventVenue =
    language === "my"
      ? event?.venue_name_my || event?.venue_name_en
      : event?.venue_name_en;
  const eventDate = event
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: timezone,
      }).format(new Date(event.starts_at))
    : formattedWeddingDate;
  return (
    <>
      <div className="dashboard-toolbar design-library-toolbar">
        <div>
          <p className="eyebrow">{t.collection}</p>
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
      {previewTemplate && (
        <section className="theme-preview-section" aria-label={t.preview}>
          <div className="theme-preview-heading">
            <div>
              <p className="eyebrow">{t.preview}</p>
              <h2>{previewTemplateCopy?.name ?? previewTemplate.name}</h2>
            </div>
            <div
              className="theme-preview-controls"
              role="group"
              aria-label={t.previewMode}
            >
              <button
                type="button"
                aria-pressed={previewMode === "desktop"}
                onClick={() => setPreviewMode("desktop")}
              >
                {t.desktop}
              </button>
              <button
                type="button"
                aria-pressed={previewMode === "mobile"}
                onClick={() => setPreviewMode("mobile")}
              >
                {t.mobile}
              </button>
            </div>
          </div>
          <div
            className={`theme-live-preview theme-${previewTemplate.theme.palette} theme-live-preview--${previewMode}`}
            aria-label={`${coupleNames} — ${formattedWeddingDate}`}
          >
            <div className="theme-live-hero">
              {previewTemplate.theme.palette === "ribbon" && (
                <span className="theme-live-ribbon" aria-hidden="true">
                  <i />
                </span>
              )}
              {previewTemplate.theme.palette === "silk" && (
                <span className="theme-live-silk" aria-hidden="true" />
              )}
              {coverImage && (
                <Image
                  className="theme-live-hero-image"
                  src={coverImage}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 65vw"
                  unoptimized
                />
              )}
              <span className="theme-live-kicker">{t.previewDate}</span>
              <strong>{coupleNames}</strong>
              <span>{formattedWeddingDate}</span>
            </div>
            <div className="theme-live-story">
              <span>{t.previewStory}</span>
              <h3>{coupleNames}</h3>
              <p>
                {invitationCopy ||
                  (language === "my"
                    ? previewTemplateCopy?.descriptionMy
                    : previewTemplateCopy?.descriptionEn)}
              </p>
            </div>
            <div className="theme-live-event">
              <span>01</span>
              <strong>{eventTitle || t.previewEvent}</strong>
              <small>
                {eventVenue ? `${eventVenue} · ${eventDate}` : eventDate}
              </small>
            </div>
          </div>
        </section>
      )}
      {templates.length === 0 ? (
        <p className="empty-state" role="status">
          {t.unavailable}
        </p>
      ) : (
        <section
          className="template-library"
          aria-labelledby="template-library-title"
        >
          <div className="template-library-heading">
            <div>
              <p className="eyebrow">{t.collection}</p>
              <h2 id="template-library-title">{t.browseTitle}</h2>
              <p>{t.browseIntro}</p>
            </div>
          </div>
          <div className="template-library-toolbar">
            <div
              className="template-filters"
              role="group"
              aria-label={t.filterLabel}
            >
              <button
                type="button"
                aria-pressed={activePalette === "all"}
                onClick={() => setActivePalette("all")}
              >
                {t.allDesigns}
              </button>
              {palettes.map((palette) => (
                <button
                  type="button"
                  aria-pressed={activePalette === palette}
                  key={palette}
                  onClick={() => setActivePalette(palette)}
                >
                  <span
                    className={`template-filter-swatch template-filter-swatch--${palette}`}
                    aria-hidden="true"
                  />
                  {t[palette]}
                </button>
              ))}
            </div>
            <p className="template-results" role="status" aria-live="polite">
              {visibleTemplates.length} {t.designs}
            </p>
          </div>
          <div className="template-grid">
            {visibleTemplates.map((template) => {
              const copyForTemplate = localizedTemplates[template.slug] ?? {
                name: template.name,
                descriptionEn: template.description,
                descriptionMy: template.description,
              };
              const selected = template.id === selectedTemplateId;
              const previewed = template.id === previewTemplate?.id;
              return (
                <article
                  className={`template-card theme-${template.theme.palette}`}
                  aria-current={selected ? "true" : undefined}
                  data-previewed={previewed || undefined}
                  key={template.id}
                >
                  <div
                    className={`template-artwork template-artwork--${template.theme.palette}`}
                    aria-hidden="true"
                  >
                    {template.theme.palette === "ribbon" && (
                      <span className="template-artwork-ribbon" />
                    )}
                    {template.theme.palette === "silk" && (
                      <span className="template-artwork-silk" />
                    )}
                    <div className="template-artwork-paper">
                      <span>{t.artworkKicker}</span>
                      <i className="template-artwork-ornament" />
                      <strong>{coupleNames}</strong>
                      <span>{formattedWeddingDate}</span>
                    </div>
                  </div>
                  <div className="template-card-copy">
                    <div className="template-card-heading">
                      <div>
                        <p className="eyebrow">
                          {selected ? t.selected : t[template.theme.palette]}
                        </p>
                        <h3>{copyForTemplate.name}</h3>
                      </div>
                      {previewed && (
                        <span className="template-previewing">
                          {t.previewDesign}
                        </span>
                      )}
                    </div>
                    <p className="template-description">
                      {language === "my"
                        ? copyForTemplate.descriptionMy
                        : copyForTemplate.descriptionEn}
                    </p>
                    <p className="template-meta">
                      {t.swatches}: {t[template.theme.palette]} · {t.font}:{" "}
                      {t[template.theme.font]} · {t.motion}:{" "}
                      {t[template.theme.motion]}
                    </p>
                    <div className="theme-card-actions">
                      <button
                        className="dashboard-link-button"
                        type="button"
                        aria-pressed={previewed}
                        onClick={() => setPreviewTemplateId(template.id)}
                      >
                        {t.previewDesign}
                      </button>
                      {canEdit && !selected && (
                        <form action={selectTemplateAction}>
                          <input
                            type="hidden"
                            name="wedding_id"
                            value={weddingId}
                          />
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
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
