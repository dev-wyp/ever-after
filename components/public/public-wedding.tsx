"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ThemeConfig } from "@/lib/validation";
import type { Database } from "@/types/database";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";
import {
  formatWeddingDate,
  localizedText,
  safeDirectionsUrl,
} from "./public-wedding-utils";
import { SilkRibbonTemplate } from "./silk-ribbon-template";
import { VelvetVowTemplate } from "./velvet-vow-template";

type Wedding = Database["public"]["Tables"]["weddings"]["Row"];
type WeddingEvent = Database["public"]["Tables"]["wedding_events"]["Row"];
type PublicMessage = Pick<
  Database["public"]["Tables"]["guestbook_messages"]["Row"],
  "id" | "guest_name" | "message" | "created_at"
>;
type WeddingStory = Pick<
  Database["public"]["Tables"]["wedding_sections"]["Row"],
  "content_en" | "content_my"
>;
type PublicMedia = Pick<
  Database["public"]["Tables"]["wedding_media"]["Row"],
  "id" | "media_type" | "alt_en" | "alt_my" | "is_cover"
> & { signedUrl: string };
type WeddingMusic = {
  id: string;
  alt_en: string;
  alt_my: string;
  signedUrl: string;
};
export type PublicWeddingProps = {
  wedding: Wedding;
  events: WeddingEvent[];
  messages: PublicMessage[];
  story: WeddingStory | null;
  media: PublicMedia[];
  music: WeddingMusic | null;
  musicTracks?: WeddingMusic[];
  giftQrCodeUrl?: string | null;
  theme: ThemeConfig;
};

const copy = {
  en: {
    language: "Choose language",
    celebration: "A celebration of love",
    theStory: "A note from the couple",
    theDay: "The wedding day",
    moments: "The celebration",
    galleryNote: "Small moments, kept close.",
    music: "A song for this moment",
    musicTitle: "Our song",
    countdown: "Until the celebration begins",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    celebrationStarted: "Today, forever begins.",
    guestbook: "Kind words",
    guestbookNote: "A few lovely notes from our guests.",
    reply: "Have a personal invitation?",
    replyNote: "Open your invitation link to reply to the couple.",
    directions: "View directions",
    scroll: "Scroll to discover",
    openPhoto: "Open photograph",
    closePhoto: "Close photograph",
    previousPhoto: "Previous photograph",
    nextPhoto: "Next photograph",
    withLove: "With love,",
    allRights: "A day made for remembering.",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    celebration: "ချစ်ခြင်းမေတ္တာကို ဂုဏ်ပြုခြင်း",
    theStory: "ဇနီးမောင်နှံထံမှ စာတို",
    theDay: "မင်္ဂလာနေ့",
    moments: "မင်္ဂလာအခမ်းအနား",
    galleryNote: "အနီးကပ်ထိန်းသိမ်းထားသော အမှတ်တရများ။",
    music: "ဤအခိုက်အတန့်အတွက် သီချင်း",
    musicTitle: "တို့နှစ်ဦး၏ သီချင်း",
    countdown: "ပွဲတော် စတင်ရန် ကျန်ရှိချိန်",
    days: "ရက်",
    hours: "နာရီ",
    minutes: "မိနစ်",
    seconds: "စက္ကန့်",
    celebrationStarted: "ယနေ့မှစ၍ ထာဝရအတွက် စတင်ပါပြီ။",
    guestbook: "ချစ်ခင်သူတို့၏ ဆုမွန်ကောင်းများ",
    guestbookNote: "ဧည့်သည်များထံမှ ချစ်စရာကောင်းသော စကားလက်ဆောင်များ။",
    reply: "ကိုယ်ပိုင်ဖိတ်စာ ရရှိထားပါသလား။",
    replyNote: "ဇနီးမောင်နှံထံ အကြောင်းပြန်ရန် ဖိတ်စာလင့်ခ်ကို ဖွင့်ပါ။",
    directions: "လမ်းညွှန်ကြည့်ရန်",
    scroll: "ဆက်လက်ကြည့်ရှုရန်",
    openPhoto: "ဓာတ်ပုံကို ဖွင့်ကြည့်ရန်",
    closePhoto: "ဓာတ်ပုံကို ပိတ်ရန်",
    previousPhoto: "ယခင်ဓာတ်ပုံ",
    nextPhoto: "နောက်ဓာတ်ပုံ",
    withLove: "မေတ္တာဖြင့်၊",
    allRights: "အမှတ်တရဖြစ်မည့် နေ့ရက်လေး။",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

const heroImage =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85";

export function PublicWedding(props: PublicWeddingProps) {
  if (props.theme.palette === "silk") {
    return <SilkRibbonTemplate {...props} />;
  }
  if (props.theme.palette === "ribbon") {
    return <VelvetVowTemplate {...props} />;
  }
  return <StandardPublicWedding {...props} />;
}

function StandardPublicWedding({
  wedding,
  events,
  messages,
  story,
  media,
  music,
  theme,
}: PublicWeddingProps) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxReturnFocus = useRef<HTMLButtonElement | null>(null);
  const lightboxTouchStart = useRef<number | null>(null);
  const t = copy[language];
  const isLightboxOpen = lightboxIndex !== null;
  const galleryImages = media.filter((item) => item.media_type === "image");
  const activeImage =
    lightboxIndex === null ? null : (galleryImages[lightboxIndex] ?? null);
  const content = language === "en" ? wedding.content_en : wedding.content_my;
  const names =
    localizedText(content, "couple_names") ||
    (language === "en"
      ? "With joy, we invite you"
      : "မေတ္တာဖြင့် ဖိတ်ကြားအပ်ပါသည်");
  const invitation = localizedText(content, "invitation");
  const storyContent = story
    ? language === "en"
      ? story.content_en
      : story.content_my
    : null;
  const storyTitle = localizedText(storyContent, "title") || names;
  const storyBody = localizedText(storyContent, "body") || invitation;
  const coverImage = media.find(
    (item) => item.is_cover && item.media_type === "image",
  );
  const targetTime = wedding.wedding_date
    ? new Date(wedding.wedding_date).getTime()
    : null;
  const remainingSeconds =
    targetTime === null || currentTime === null
      ? null
      : Math.max(0, Math.floor((targetTime - currentTime) / 1000));
  const countdownParts =
    remainingSeconds === null
      ? null
      : [
          { label: t.days, value: Math.floor(remainingSeconds / 86400) },
          {
            label: t.hours,
            value: Math.floor((remainingSeconds % 86400) / 3600),
          },
          {
            label: t.minutes,
            value: Math.floor((remainingSeconds % 3600) / 60),
          },
          { label: t.seconds, value: remainingSeconds % 60 },
        ];

  useEffect(() => {
    document.documentElement.lang = language;
    const sections = document.querySelectorAll<HTMLElement>(".motion-reveal");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      sections.forEach((section) =>
        section.classList.add("motion-reveal--visible"),
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("motion-reveal--visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.94) {
        section.classList.add("motion-reveal--visible");
      } else {
        section.classList.add("motion-reveal--pending");
        observer.observe(section);
      }
    });
    return () => observer.disconnect();
  }, [language]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight" && galleryImages.length > 1) {
        setLightboxIndex((index) =>
          index === null ? null : (index + 1) % galleryImages.length,
        );
      }
      if (event.key === "ArrowLeft" && galleryImages.length > 1) {
        setLightboxIndex((index) =>
          index === null
            ? null
            : (index - 1 + galleryImages.length) % galleryImages.length,
        );
      }
      if (event.key === "Tab") {
        const dialog =
          document.querySelector<HTMLElement>(".lightbox-backdrop");
        const controls = dialog?.querySelectorAll<HTMLButtonElement>(
          "button:not([disabled])",
        );
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      lightboxReturnFocus.current?.focus();
    };
  }, [isLightboxOpen, galleryImages.length]);

  useEffect(() => {
    const updateTime = () => setCurrentTime(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main
      className={`public-wedding theme-${theme.palette} font-${theme.font} motion-${theme.motion}`}
      data-theme={theme.palette}
    >
      <div className="public-atmosphere" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <header className="public-wedding-header">
        <Link
          className="wordmark"
          href={`/w/${wedding.slug}`}
          aria-label={names}
        >
          {names}
        </Link>
        <nav
          aria-label={
            language === "en" ? "Wedding sections" : "မင်္ဂလာအစီအစဉ်များ"
          }
        >
          <a href="#story">{t.theStory}</a>
          <a href="#the-day">{t.theDay}</a>
          {media.length > 0 && <a href="#gallery">{t.moments}</a>}
          <a href="#guestbook">{t.guestbook}</a>
        </nav>
        <LanguageSwitch
          language={language}
          label={t.language}
          onChange={setLanguage}
        />
      </header>

      <section className="public-wedding-hero">
        <Image
          src={coverImage?.signedUrl ?? heroImage}
          alt={
            coverImage
              ? language === "my"
                ? coverImage.alt_my
                : coverImage.alt_en
              : ""
          }
          fill
          priority
          sizes="100vw"
          quality={82}
          unoptimized={Boolean(coverImage)}
        />
        <div className="public-wedding-hero-shade" aria-hidden="true" />
        {theme.palette === "ribbon" && (
          <div className="public-hero-ribbon" aria-hidden="true">
            <span className="public-hero-ribbon-loop public-hero-ribbon-loop--left" />
            <span className="public-hero-ribbon-loop public-hero-ribbon-loop--right" />
            <i />
          </div>
        )}
        <div className="public-wedding-hero-content">
          <p className="eyebrow">{t.celebration}</p>
          <h1>{names}</h1>
          {wedding.wedding_date && (
            <p className="public-wedding-date">
              {formatWeddingDate(
                wedding.wedding_date,
                language,
                wedding.timezone,
              )}
            </p>
          )}
          <a className="public-hero-scroll" href="#story">
            <span aria-hidden="true" />
            {t.scroll}
          </a>
        </div>
        <span className="public-hero-index" aria-hidden="true">
          EVER AFTER · 01
        </span>
      </section>

      <section
        className="public-wedding-content public-wedding-note motion-reveal"
        id="story"
      >
        <div className="public-story-copy">
          <p className="eyebrow">{t.theStory}</p>
          <h2>{storyTitle}</h2>
          {storyBody && (
            <p className="public-wedding-invitation">{storyBody}</p>
          )}
          <span className="public-story-signature">{names}</span>
        </div>
        <div className="public-story-collage" aria-label={t.theStory}>
          <figure className="public-story-photo public-story-photo--main">
            <Image
              src={coverImage?.signedUrl ?? heroImage}
              alt={
                coverImage
                  ? language === "my"
                    ? coverImage.alt_my || names
                    : coverImage.alt_en || names
                  : names
              }
              fill
              sizes="(max-width: 760px) 84vw, 42vw"
              unoptimized={Boolean(coverImage)}
            />
          </figure>
          {media
            .filter((item) => item.media_type === "image" && !item.is_cover)
            .slice(0, 1)
            .map((item) => (
              <figure
                className="public-story-photo public-story-photo--detail"
                key={item.id}
              >
                <Image
                  src={item.signedUrl}
                  alt={
                    language === "my"
                      ? item.alt_my || names
                      : item.alt_en || names
                  }
                  fill
                  sizes="(max-width: 760px) 42vw, 20vw"
                  unoptimized
                />
              </figure>
            ))}
          <span className="public-story-seal" aria-hidden="true">
            {names}
          </span>
        </div>
      </section>

      {countdownParts && (
        <section
          className="public-wedding-countdown"
          aria-label={t.countdown}
          aria-live="off"
        >
          <p className="eyebrow">{t.countdown}</p>
          {remainingSeconds === 0 ? (
            <p>{t.celebrationStarted}</p>
          ) : (
            <div className="public-countdown-grid">
              {countdownParts.map((part) => (
                <div className="public-countdown-unit" key={part.label}>
                  <strong>
                    {part.value.toLocaleString(
                      language === "my" ? "my-MM" : "en-US",
                    )}
                  </strong>
                  <span>{part.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {media.length > 0 && (
        <section
          className="public-wedding-content public-wedding-gallery motion-reveal"
          id="gallery"
        >
          <p className="eyebrow">{t.moments}</p>
          <h2>{t.galleryNote}</h2>
          <div className="public-media-grid">
            {media.map((item) => {
              const alt =
                language === "my" ? item.alt_my || item.alt_en : item.alt_en;
              if (item.media_type === "image") {
                const imageIndex = galleryImages.findIndex(
                  (image) => image.id === item.id,
                );
                return (
                  <figure className="public-media-item" key={item.id}>
                    <button
                      className="public-media-trigger"
                      type="button"
                      aria-label={`${t.openPhoto}: ${alt || names}`}
                      onClick={(event) => {
                        lightboxReturnFocus.current = event.currentTarget;
                        setLightboxIndex(imageIndex);
                      }}
                    >
                      <Image
                        src={item.signedUrl}
                        alt={alt}
                        fill
                        sizes="(max-width: 760px) 48vw, 42vw"
                        unoptimized
                      />
                    </button>
                    <figcaption>{alt || names}</figcaption>
                  </figure>
                );
              }
              return (
                <figure className="public-media-item" key={item.id}>
                  <video
                    src={item.signedUrl}
                    controls
                    preload="none"
                    aria-label={alt}
                  />
                  <figcaption>{alt || names}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {music && (
        <section className="public-wedding-music" aria-label={t.music}>
          <p className="eyebrow">{t.music}</p>
          <h2>
            {(language === "my" ? music.alt_my : music.alt_en) || t.musicTitle}
          </h2>
          <audio
            src={music.signedUrl}
            controls
            preload="none"
            aria-label={t.music}
          />
        </section>
      )}

      <section className="public-wedding-content motion-reveal" id="the-day">
        <p className="eyebrow">{t.theDay}</p>
        <h2>
          {wedding.wedding_date
            ? formatWeddingDate(
                wedding.wedding_date,
                language,
                wedding.timezone,
              )
            : names}
        </h2>
        {events.length > 0 ? (
          <div className="public-wedding-events">
            {events.map((event, index) => {
              const description =
                language === "en" ? event.description_en : event.description_my;
              const directionsUrl = safeDirectionsUrl(event.directions_url);
              return (
                <article
                  className="public-wedding-event motion-reveal"
                  key={event.id}
                  style={{ transitionDelay: `${index * 90}ms` }}
                >
                  <span className="public-event-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>
                      {language === "en"
                        ? event.title_en
                        : event.title_my || event.title_en}
                    </h3>
                    {description && <p>{description}</p>}
                    <p>
                      {language === "en"
                        ? event.venue_name_en
                        : event.venue_name_my || event.venue_name_en}
                      {event.address ? ` · ${event.address}` : ""}
                    </p>
                    {directionsUrl && (
                      <a href={directionsUrl} target="_blank" rel="noreferrer">
                        {t.directions}
                      </a>
                    )}
                  </div>
                  <time dateTime={event.starts_at}>
                    {formatWeddingDate(
                      event.starts_at,
                      language,
                      wedding.timezone,
                    )}
                  </time>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="public-wedding-event">
            <p>
              {wedding.wedding_date
                ? formatWeddingDate(
                    wedding.wedding_date,
                    language,
                    wedding.timezone,
                  )
                : names}
            </p>
          </div>
        )}
      </section>

      <section
        className="public-wedding-content public-wedding-guestbook motion-reveal"
        id="guestbook"
      >
        <p className="eyebrow">{t.guestbook}</p>
        <h2>{t.guestbookNote}</h2>
        {messages.length > 0 ? (
          <div className="public-message-list">
            {messages.map((message) => (
              <blockquote key={message.id}>
                <p>{message.message}</p>
                <cite>{message.guest_name}</cite>
              </blockquote>
            ))}
          </div>
        ) : (
          <p>{t.guestbookNote}</p>
        )}
      </section>

      <section className="public-wedding-reply motion-reveal">
        <p className="eyebrow">{t.reply}</p>
        <p>{t.replyNote}</p>
      </section>

      <footer className="public-wedding-footer">
        <p>{t.withLove}</p>
        <span className="public-wedding-footer-names">{names}</span>
        <p>{t.allRights}</p>
      </footer>
      {activeImage && lightboxIndex !== null && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t.moments}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxIndex(null);
          }}
        >
          <button
            className="lightbox-close"
            type="button"
            aria-label={t.closePhoto}
            autoFocus
            onClick={() => setLightboxIndex(null)}
          >
            ×
          </button>
          {galleryImages.length > 1 && (
            <button
              className="lightbox-previous"
              type="button"
              aria-label={t.previousPhoto}
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + galleryImages.length) %
                    galleryImages.length,
                )
              }
            >
              ‹
            </button>
          )}
          <figure className="lightbox-figure">
            <div
              className="lightbox-photo"
              onTouchStart={(event) => {
                lightboxTouchStart.current =
                  event.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const start = lightboxTouchStart.current;
                const end = event.changedTouches[0]?.clientX;
                lightboxTouchStart.current = null;
                if (
                  start === null ||
                  end === undefined ||
                  galleryImages.length < 2
                ) {
                  return;
                }
                const delta = end - start;
                if (Math.abs(delta) < 48) return;
                setLightboxIndex(
                  (lightboxIndex +
                    (delta < 0 ? 1 : -1) +
                    galleryImages.length) %
                    galleryImages.length,
                );
              }}
            >
              <Image
                src={activeImage.signedUrl}
                alt={
                  language === "my"
                    ? activeImage.alt_my || activeImage.alt_en
                    : activeImage.alt_en
                }
                fill
                sizes="(max-width: 760px) 92vw, 78vw"
                unoptimized
              />
            </div>
            <figcaption>
              {language === "my"
                ? activeImage.alt_my || activeImage.alt_en
                : activeImage.alt_en}
            </figcaption>
          </figure>
          {galleryImages.length > 1 && (
            <button
              className="lightbox-next"
              type="button"
              aria-label={t.nextPhoto}
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % galleryImages.length)
              }
            >
              ›
            </button>
          )}
        </div>
      )}
    </main>
  );
}
