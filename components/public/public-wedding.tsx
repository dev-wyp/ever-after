"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ThemeConfig } from "@/lib/validation";
import type { Database, Json } from "@/types/database";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";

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
    withLove: "မေတ္တာဖြင့်၊",
    allRights: "အမှတ်တရဖြစ်မည့် နေ့ရက်လေး။",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

const heroImage =
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85";

function localizedText(content: Json, key: string): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const value = content[key];
  return typeof value === "string" ? value : "";
}

function safeDirectionsUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function formatDate(
  value: string,
  language: PublicLanguage,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone,
  }).format(new Date(value));
}

export function PublicWedding({
  wedding,
  events,
  messages,
  story,
  media,
  music,
  theme,
}: {
  wedding: Wedding;
  events: WeddingEvent[];
  messages: PublicMessage[];
  story: WeddingStory | null;
  media: PublicMedia[];
  music: WeddingMusic | null;
  theme: ThemeConfig;
}) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const t = copy[language];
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
    const updateTime = () => setCurrentTime(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main
      className={`public-wedding theme-${theme.palette} font-${theme.font} motion-${theme.motion}`}
    >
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
        <div className="public-wedding-hero-content">
          <p className="eyebrow">{t.celebration}</p>
          <h1>{names}</h1>
          {wedding.wedding_date && (
            <p className="public-wedding-date">
              {formatDate(wedding.wedding_date, language, wedding.timezone)}
            </p>
          )}
        </div>
      </section>

      <section
        className="public-wedding-content public-wedding-note motion-reveal"
        id="story"
      >
        <p className="eyebrow">{t.theStory}</p>
        <h2>{storyTitle}</h2>
        {storyBody && <p className="public-wedding-invitation">{storyBody}</p>}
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
                <div key={part.label}>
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
            {media.map((item) => (
              <figure className="public-media-item" key={item.id}>
                {item.media_type === "image" ? (
                  <Image
                    src={item.signedUrl}
                    alt={language === "my" ? item.alt_my : item.alt_en}
                    fill
                    sizes="(max-width: 760px) 90vw, 46vw"
                    unoptimized
                  />
                ) : (
                  <video
                    src={item.signedUrl}
                    controls
                    preload="none"
                    aria-label={language === "my" ? item.alt_my : item.alt_en}
                  />
                )}
              </figure>
            ))}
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
            ? formatDate(wedding.wedding_date, language, wedding.timezone)
            : names}
        </h2>
        {events.length > 0 ? (
          <div className="public-wedding-events">
            {events.map((event) => {
              const description =
                language === "en" ? event.description_en : event.description_my;
              const directionsUrl = safeDirectionsUrl(event.directions_url);
              return (
                <article className="public-wedding-event" key={event.id}>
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
                    {formatDate(event.starts_at, language, wedding.timezone)}
                  </time>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="public-wedding-event">
            <p>
              {wedding.wedding_date
                ? formatDate(wedding.wedding_date, language, wedding.timezone)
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
    </main>
  );
}
