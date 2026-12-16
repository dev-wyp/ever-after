"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PublicWeddingProps } from "./public-wedding";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";
import {
  formatWeddingDate,
  localizedText,
  safeDirectionsUrl,
} from "./public-wedding-utils";

const copy = {
  en: {
    language: "Choose language",
    invitation: "An invitation to celebrate",
    openInvitation: "Open the invitation",
    skip: "Skip the introduction",
    story: "A story in two portraits",
    familyEyebrow: "With the blessing of our families",
    familyHeading: "Together with our families",
    announcement: "With joy, we invite you to celebrate our wedding",
    celebration: "The celebration",
    gallery: "Collected moments",
    galleryTitle: "A little of our story",
    openPhoto: "Open photograph",
    closePhoto: "Close photograph",
    previousPhoto: "Previous photograph",
    nextPhoto: "Next photograph",
    event: "The wedding day",
    venue: "Where we gather",
    directions: "Get directions",
    mapTitle: "Map to the celebration venue",
    countdown: "Until our day",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    started: "The celebration has begun.",
    calendar: "Add to calendar",
    dressCode: "A note on attire",
    guestbook: "Words to keep",
    guestbookEmpty: "The couple has not shared any guestbook notes yet.",
    guestbookPrompt: "Have a personal invitation?",
    guestbookPromptNote:
      "Use the RSVP or guestbook link in your invitation to send a note.",
    gift: "A thoughtful gesture",
    giftOpen: "Open the gift box",
    giftClose: "Close the gift box",
    copyGift: "Copy gift details",
    copied: "Gift details copied",
    copyFailed: "Could not copy. Please select and copy the details.",
    reply: "Reply to the couple",
    replyNote:
      "RSVP is available through the personal link included with your invitation.",
    withLove: "With love,",
    footer: "A day made for remembering.",
    photoCount: "Photograph",
    dateLabel: "Wedding date",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    invitation: "မင်္ဂလာပွဲသို့ ဖိတ်ကြားအပ်ပါသည်",
    openInvitation: "ဖိတ်စာကို ဖွင့်ရန်",
    skip: "မိတ်ဆက်ကို ကျော်ရန်",
    story: "ပုံရိပ်နှစ်ခု၊ ဇာတ်လမ်းတစ်ပုဒ်",
    familyEyebrow: "မိသားစုများ၏ ကောင်းချီးဖြင့်",
    familyHeading: "မိသားစုများနှင့်အတူ",
    announcement:
      "ကျွန်ုပ်တို့၏ မင်္ဂလာပွဲသို့ ကြွရောက်ချီးမြှင့်ရန် ဖိတ်ကြားအပ်ပါသည်",
    celebration: "မင်္ဂလာအစီအစဉ်များ",
    gallery: "သိမ်းဆည်းထားသော အမှတ်တရများ",
    galleryTitle: "တို့နှစ်ဦး၏ ဇာတ်လမ်းတစ်စိတ်တစ်ပိုင်း",
    openPhoto: "ဓာတ်ပုံကို ဖွင့်ကြည့်ရန်",
    closePhoto: "ဓာတ်ပုံကို ပိတ်ရန်",
    previousPhoto: "ယခင်ဓာတ်ပုံ",
    nextPhoto: "နောက်ဓာတ်ပုံ",
    event: "မင်္ဂလာနေ့",
    venue: "တွေ့ဆုံမည့်နေရာ",
    directions: "လမ်းညွှန်ကြည့်ရန်",
    mapTitle: "မင်္ဂလာပွဲကျင်းပရာနေရာ၏ မြေပုံ",
    countdown: "မင်္ဂလာနေ့အထိ",
    days: "ရက်",
    hours: "နာရီ",
    minutes: "မိနစ်",
    seconds: "စက္ကန့်",
    started: "မင်္ဂလာပွဲ စတင်ပါပြီ။",
    calendar: "ပြက္ခဒိန်ထဲသို့ ထည့်ရန်",
    dressCode: "ဝတ်စားဆင်ယင်မှု",
    guestbook: "သိမ်းထားလိုသော စကားလက်ဆောင်",
    guestbookEmpty: "ဧည့်သည်စာအုပ်တွင် မက်ဆေ့ချ် မရှိသေးပါ။",
    guestbookPrompt: "ကိုယ်ပိုင်ဖိတ်စာ ရရှိထားပါသလား။",
    guestbookPromptNote:
      "စာတိုပေးပို့ရန် ဖိတ်စာတွင်ပါရှိသော RSVP သို့မဟုတ် ဧည့်သည်စာအုပ်လင့်ခ်ကို အသုံးပြုပါ။",
    gift: "လက်ဆောင်ပေးလိုပါက",
    giftOpen: "လက်ဆောင်သေတ္တာကို ဖွင့်ရန်",
    giftClose: "လက်ဆောင်သေတ္တာကို ပိတ်ရန်",
    copyGift: "လက်ဆောင်အချက်အလက်ကို ကူးရန်",
    copied: "လက်ဆောင်အချက်အလက်ကို ကူးယူပြီးပါပြီ",
    copyFailed: "ကူးယူ၍မရပါ။ အချက်အလက်ကို ရွေးချယ်ပြီး ကူးယူပါ။",
    reply: "ဇနီးမောင်နှံထံ အကြောင်းပြန်ရန်",
    replyNote:
      "ဖိတ်စာနှင့်အတူ ရရှိထားသော ကိုယ်ပိုင်လင့်ခ်မှ RSVP ပြုလုပ်နိုင်ပါသည်။",
    withLove: "မေတ္တာဖြင့်၊",
    footer: "အမှတ်တရဖြစ်မည့် နေ့ရက်လေး။",
    photoCount: "ဓာတ်ပုံ",
    dateLabel: "မင်္ဂလာနေ့",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

function getCalendarParts(
  date: Date,
  timeZone: string,
): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone,
  }).formatToParts(date);
  const readPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: readPart("year"),
    month: readPart("month"),
    day: readPart("day"),
  };
}

function calendarDatePart(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function googleCalendarUrl({
  weddingDate,
  firstEvent,
  names,
  venue,
  address,
}: {
  weddingDate: string | null;
  firstEvent: string | null;
  names: string;
  venue: string;
  address: string;
}): string | null {
  const start = new Date(weddingDate ?? firstEvent ?? "");
  if (!Number.isFinite(start.getTime())) return null;
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: names,
    dates: `${calendarDatePart(start)}/${calendarDatePart(end)}`,
  });
  if (venue || address) {
    params.set("location", [venue, address].filter(Boolean).join(", "));
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function AnemoneFlower({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`velvet-flower ${className}`}
      viewBox="0 0 96 96"
      aria-hidden="true"
      focusable="false"
    >
      <g className="velvet-flower-petals">
        <ellipse cx="48" cy="21" rx="8" ry="17" />
        <ellipse cx="48" cy="21" rx="8" ry="17" transform="rotate(45 48 48)" />
        <ellipse cx="48" cy="21" rx="8" ry="17" transform="rotate(90 48 48)" />
        <ellipse cx="48" cy="21" rx="8" ry="17" transform="rotate(135 48 48)" />
      </g>
      <circle className="velvet-flower-center" cx="48" cy="48" r="13" />
      <circle className="velvet-flower-center-detail" cx="48" cy="48" r="6" />
    </svg>
  );
}

function SilkThread({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`velvet-thread ${className}`}
      viewBox="0 0 340 48"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 27c54-38 78 39 132 2s77-33 113-7 58 14 93-9" />
    </svg>
  );
}

function SectionDivider() {
  return (
    <div className="velvet-divider" aria-hidden="true">
      <span />
      <AnemoneFlower />
      <span />
    </div>
  );
}

function SatinBow() {
  return (
    <span className="velvet-bow" aria-hidden="true">
      <i />
      <i />
      <b />
      <em />
    </span>
  );
}

function TimelineMark({ index }: { index: number }) {
  const variant = index % 3;
  return (
    <span className="velvet-timeline-mark" aria-hidden="true">
      {variant === 0 ? (
        <svg viewBox="0 0 36 36">
          <circle cx="18" cy="19" r="10" />
          <circle cx="18" cy="19" r="6.5" />
          <path d="M8 5c4 0 5 5 10 5s6-5 10-5M18 10v6" />
        </svg>
      ) : variant === 1 ? (
        <svg viewBox="0 0 36 36">
          <path d="M12 5h12l-1 9 6 13H7l6-13-1-9ZM12 5h12M11 23h14" />
          <path d="M15 5v8M21 5v8" />
        </svg>
      ) : (
        <svg viewBox="0 0 36 36">
          <path d="M11 6h14v22H11zM8 29h20M14 3h8M14 12h8" />
          <path d="M18 1v5M14 1h8" />
        </svg>
      )}
    </span>
  );
}

export function VelvetVowTemplate({
  wedding,
  events,
  messages,
  story,
  media,
  music,
  theme,
}: PublicWeddingProps) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [coverDismissed, setCoverDismissed] = useState(false);
  const [opening, setOpening] = useState(false);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const mainRef = useRef<HTMLElement | null>(null);
  const lightboxReturnFocus = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<number | null>(null);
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
  const storyTitle = localizedText(storyContent, "title");
  const storyBody = localizedText(storyContent, "body") || invitation;
  const familyNames = localizedText(content, "family_names");
  const familyAnnouncement = localizedText(content, "family_announcement");
  const dressCode = localizedText(content, "dress_code");
  const giftInformation = localizedText(content, "gift_information");
  const photos = media.filter((item) => item.media_type === "image");
  const coverImage = photos.find((item) => item.is_cover) ?? photos[0];
  const otherPhotos = coverImage
    ? photos.filter((item) => item.id !== coverImage.id)
    : [];
  const firstEvent = events[0] ?? null;
  const venueName = firstEvent
    ? language === "my"
      ? firstEvent.venue_name_my || firstEvent.venue_name_en
      : firstEvent.venue_name_en
    : "";
  const venueAddress = firstEvent?.address ?? "";
  const mapQuery = [venueName, venueAddress].filter(Boolean).join(", ");
  const directionsUrl =
    (firstEvent && safeDirectionsUrl(firstEvent.directions_url)) ||
    (mapQuery
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`
      : null);
  const calendarUrl = googleCalendarUrl({
    weddingDate: wedding.wedding_date,
    firstEvent: firstEvent?.starts_at ?? null,
    names,
    venue: venueName,
    address: venueAddress,
  });
  const activeImage =
    lightboxIndex === null ? null : (photos[lightboxIndex] ?? null);
  const targetTime = wedding.wedding_date
    ? new Date(wedding.wedding_date).getTime()
    : null;
  const remainingSeconds =
    targetTime === null || currentTime === null
      ? null
      : Math.max(0, Math.floor((targetTime - currentTime) / 1000));
  const countdown = useMemo(() => {
    if (remainingSeconds === null) return null;
    return [
      { label: t.days, value: Math.floor(remainingSeconds / 86400) },
      { label: t.hours, value: Math.floor((remainingSeconds % 86400) / 3600) },
      { label: t.minutes, value: Math.floor((remainingSeconds % 3600) / 60) },
      { label: t.seconds, value: remainingSeconds % 60 },
    ];
  }, [remainingSeconds, t.days, t.hours, t.minutes, t.seconds]);
  const dateParts =
    wedding.wedding_date && targetTime !== null
      ? getCalendarParts(new Date(targetTime), wedding.timezone)
      : null;
  const calendarDays = dateParts
    ? Array.from(
        {
          length: new Date(
            Date.UTC(dateParts.year, dateParts.month, 0),
          ).getUTCDate(),
        },
        (_, index) => index + 1,
      )
    : [];
  const calendarLeadingDays = dateParts
    ? new Date(Date.UTC(dateParts.year, dateParts.month - 1, 1)).getUTCDay()
    : 0;
  const calendarMonth = dateParts
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(dateParts.year, dateParts.month - 1, 15, 12)))
    : "";
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
      weekday: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2023, 0, 1 + index, 12))),
  );

  const dismissCover = useCallback(() => {
    setCoverDismissed(true);
    setOpening(false);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (coverDismissed) {
      mainRef.current?.focus({ preventScroll: true });
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = document.querySelector<HTMLElement>(
      ".velvet-cover[role='dialog']",
    );
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissCover();
      }
      if (event.key !== "Tab") return;
      const buttons = dialog?.querySelectorAll<HTMLButtonElement>(
        "button:not([disabled])",
      );
      if (!buttons?.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [coverDismissed, dismissCover]);

  useEffect(() => {
    if (!opening) return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      dismissCover();
      return;
    }
    const timeout = window.setTimeout(dismissCover, 1650);
    return () => window.clearTimeout(timeout);
  }, [opening, dismissCover]);

  useEffect(() => {
    if (!wedding.wedding_date) return;
    const updateTime = () => setCurrentTime(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, [wedding.wedding_date]);

  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>(
      ".velvet-section-heading, .velvet-event, .velvet-gallery-item, .velvet-timeline-item, .velvet-dress-code",
    );
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      revealItems.forEach((item) =>
        item.classList.add("velvet-reveal-visible"),
      );
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("velvet-reveal-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );
    revealItems.forEach((item) => {
      item.classList.add("velvet-reveal-pending");
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight" && photos.length > 1) {
        setLightboxIndex((index) =>
          index === null ? null : (index + 1) % photos.length,
        );
      }
      if (event.key === "ArrowLeft" && photos.length > 1) {
        setLightboxIndex((index) =>
          index === null ? null : (index - 1 + photos.length) % photos.length,
        );
      }
      if (event.key === "Tab") {
        const dialog = document.querySelector<HTMLElement>(
          ".velvet-lightbox[role='dialog']",
        );
        const buttons = dialog?.querySelectorAll<HTMLButtonElement>(
          "button:not([disabled])",
        );
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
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
  }, [lightboxIndex, photos.length]);

  async function copyGiftInformation() {
    try {
      await navigator.clipboard.writeText(giftInformation);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  const showGiftCopyStatus = copyState !== "idle";

  return (
    <div
      className={`public-wedding theme-${theme.palette} font-${theme.font} motion-${theme.motion} velvet-vow`}
      data-theme={theme.palette}
    >
      <header className="velvet-header">
        <a className="velvet-wordmark" href="#top" aria-label={names}>
          EVER AFTER
        </a>
        <nav
          aria-label={
            language === "en" ? "Wedding sections" : "မင်္ဂလာအစီအစဉ်များ"
          }
        >
          <a href="#story">{t.story}</a>
          {events.length > 0 && <a href="#celebration">{t.celebration}</a>}
          {photos.length > 0 && <a href="#gallery">{t.gallery}</a>}
          <a href="#guestbook">{t.guestbook}</a>
        </nav>
        <LanguageSwitch
          language={language}
          label={t.language}
          onChange={setLanguage}
        />
      </header>

      <section className="velvet-hero" id="top">
        <div className="velvet-hero-paper" aria-hidden="true" />
        <div className="velvet-hero-content">
          <p className="eyebrow">{t.invitation}</p>
          <AnemoneFlower className="velvet-hero-flower" />
          <h1>{names}</h1>
          {invitation && <p className="velvet-hero-note">{invitation}</p>}
          {wedding.wedding_date && (
            <time className="velvet-hero-date" dateTime={wedding.wedding_date}>
              {formatWeddingDate(
                wedding.wedding_date,
                language,
                wedding.timezone,
              )}
            </time>
          )}
          <a href="#story" className="velvet-hero-link">
            {t.skip}
          </a>
        </div>
        {coverImage && (
          <figure className="velvet-hero-portrait">
            <Image
              src={coverImage.signedUrl}
              alt={
                language === "my"
                  ? coverImage.alt_my || names
                  : coverImage.alt_en || names
              }
              fill
              priority
              sizes="(max-width: 760px) 68vw, 35vw"
              unoptimized
            />
          </figure>
        )}
        <div className="velvet-hero-ribbon" aria-hidden="true">
          <SatinBow />
        </div>
        <span className="velvet-hero-index" aria-hidden="true">
          EVER AFTER · 01
        </span>
      </section>

      <main
        className="velvet-page"
        ref={mainRef}
        tabIndex={-1}
        aria-label={names}
      >
        <section className="velvet-introduction" id="story">
          <div className="velvet-intro-copy">
            <p className="eyebrow">{t.story}</p>
            <h2>{storyTitle || names}</h2>
            {storyBody && <p>{storyBody}</p>}
            <span className="velvet-signature">{names}</span>
            <SilkThread />
          </div>
          <div className="velvet-portrait-pair">
            {coverImage && (
              <figure className="velvet-photo velvet-photo--main">
                <Image
                  src={coverImage.signedUrl}
                  alt={
                    language === "my"
                      ? coverImage.alt_my || names
                      : coverImage.alt_en || names
                  }
                  fill
                  sizes="(max-width: 760px) 78vw, 34vw"
                  unoptimized
                />
              </figure>
            )}
            {otherPhotos[0] && (
              <figure className="velvet-photo velvet-photo--detail">
                <Image
                  src={otherPhotos[0].signedUrl}
                  alt={
                    language === "my"
                      ? otherPhotos[0].alt_my || names
                      : otherPhotos[0].alt_en || names
                  }
                  fill
                  sizes="(max-width: 760px) 46vw, 21vw"
                  unoptimized
                />
              </figure>
            )}
            <AnemoneFlower className="velvet-intro-flower" />
          </div>
        </section>

        {(familyNames || familyAnnouncement) && (
          <section className="velvet-family">
            <p className="eyebrow">{t.familyEyebrow}</p>
            <SectionDivider />
            <h2>{t.familyHeading}</h2>
            {familyNames && (
              <p className="velvet-family-names">{familyNames}</p>
            )}
            {familyAnnouncement && <p>{familyAnnouncement}</p>}
            <SatinBow />
          </section>
        )}

        {events.length > 0 && (
          <section className="velvet-celebration" id="celebration">
            <div className="velvet-section-heading">
              <p className="eyebrow">{t.celebration}</p>
              <h2>{names}</h2>
              <SectionDivider />
            </div>
            <div className="velvet-event-list">
              {events.map((event, index) => {
                const title =
                  language === "my"
                    ? event.title_my || event.title_en
                    : event.title_en;
                const description =
                  language === "my"
                    ? event.description_my || event.description_en
                    : event.description_en;
                const eventVenue =
                  language === "my"
                    ? event.venue_name_my || event.venue_name_en
                    : event.venue_name_en;
                const eventDirections = safeDirectionsUrl(event.directions_url);
                return (
                  <article
                    className={`velvet-event${index % 2 ? " velvet-event--reverse" : ""}`}
                    key={event.id}
                  >
                    <div className="velvet-event-art">
                      <span className="velvet-date-block">
                        <small>{t.dateLabel}</small>
                        <strong>
                          {new Intl.DateTimeFormat(
                            language === "my" ? "my-MM" : "en-US",
                            {
                              day: "2-digit",
                              month: "short",
                              timeZone: wedding.timezone,
                            },
                          ).format(new Date(event.starts_at))}
                        </strong>
                        <i>
                          {new Intl.DateTimeFormat(
                            language === "my" ? "my-MM" : "en-US",
                            {
                              year: "numeric",
                              timeZone: wedding.timezone,
                            },
                          ).format(new Date(event.starts_at))}
                        </i>
                      </span>
                      <AnemoneFlower />
                      <SilkThread />
                    </div>
                    <div className="velvet-event-copy">
                      <span className="eyebrow">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{title}</h3>
                      <time dateTime={event.starts_at}>
                        {formatWeddingDate(
                          event.starts_at,
                          language,
                          wedding.timezone,
                        )}
                      </time>
                      {description && <p>{description}</p>}
                      {(eventVenue || event.address) && (
                        <p className="velvet-event-venue">
                          {[eventVenue, event.address]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {eventDirections && (
                        <a
                          className="velvet-text-link"
                          href={eventDirections}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t.directions} <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {photos.length > 0 && (
          <section className="velvet-gallery" id="gallery">
            <div className="velvet-section-heading">
              <p className="eyebrow">{t.gallery}</p>
              <h2>{t.galleryTitle}</h2>
              <SectionDivider />
            </div>
            <div className="velvet-gallery-grid">
              {photos.map((photo, index) => {
                const alt =
                  language === "my"
                    ? photo.alt_my || photo.alt_en || names
                    : photo.alt_en || names;
                return (
                  <figure
                    className={`velvet-gallery-item velvet-gallery-item--${(index % 4) + 1}`}
                    key={photo.id}
                  >
                    <button
                      type="button"
                      aria-label={`${t.openPhoto}: ${alt}`}
                      onClick={(event) => {
                        lightboxReturnFocus.current = event.currentTarget;
                        setLightboxIndex(index);
                      }}
                    >
                      <Image
                        src={photo.signedUrl}
                        alt={alt}
                        fill
                        sizes="(max-width: 760px) 46vw, 30vw"
                        unoptimized
                      />
                      <span aria-hidden="true">+</span>
                    </button>
                    {alt && <figcaption>{alt}</figcaption>}
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        {wedding.wedding_date && dateParts && (
          <section className="velvet-countdown">
            <div className="velvet-countdown-copy">
              <p className="eyebrow">{t.countdown}</p>
              {remainingSeconds === null ? null : remainingSeconds > 0 &&
                countdown ? (
                <div className="velvet-countdown-grid" aria-live="off">
                  {countdown.map((unit) => (
                    <div key={unit.label}>
                      <strong>
                        {unit.value.toLocaleString(
                          language === "my" ? "my-MM" : "en-US",
                        )}
                      </strong>
                      <span>{unit.label}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="velvet-countdown-today">{t.started}</p>
              )}
              {calendarUrl && (
                <a
                  className="velvet-calendar-link"
                  href={calendarUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.calendar} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
            <div className="velvet-mini-calendar" aria-label={calendarMonth}>
              <h3>{calendarMonth}</h3>
              <div className="velvet-calendar-days" aria-hidden="true">
                {weekDays.map((day, index) => (
                  <span key={`${day}-${index}`}>{day}</span>
                ))}
              </div>
              <div className="velvet-calendar-days">
                {Array.from({ length: calendarLeadingDays }, (_, index) => (
                  <span key={`blank-${index}`} aria-hidden="true" />
                ))}
                {calendarDays.map((day) => (
                  <span
                    className={
                      day === dateParts.day ? "velvet-calendar-wedding-day" : ""
                    }
                    key={day}
                    aria-current={day === dateParts.day ? "date" : undefined}
                  >
                    {day.toLocaleString(language === "my" ? "my-MM" : "en-US")}
                  </span>
                ))}
              </div>
              <AnemoneFlower />
            </div>
          </section>
        )}

        {firstEvent && (venueName || venueAddress) && (
          <section className="velvet-venue">
            <div className="velvet-venue-copy">
              <p className="eyebrow">{t.venue}</p>
              <h2>{venueName || t.venue}</h2>
              {venueAddress && <p>{venueAddress}</p>}
              {directionsUrl && (
                <a
                  className="velvet-text-link"
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.directions} <span aria-hidden="true">↗</span>
                </a>
              )}
              <AnemoneFlower />
            </div>
            {mapQuery && (
              <div className="velvet-map">
                <iframe
                  title={t.mapTitle}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </section>
        )}

        {dressCode && (
          <section className="velvet-dress-code">
            <AnemoneFlower />
            <div>
              <p className="eyebrow">{t.dressCode}</p>
              <p>{dressCode}</p>
            </div>
            <SatinBow />
          </section>
        )}

        {events.length > 0 && (
          <section className="velvet-timeline">
            <div className="velvet-section-heading">
              <p className="eyebrow">{t.event}</p>
              <h2>{names}</h2>
            </div>
            <div className="velvet-timeline-list">
              {events.map((event, index) => (
                <article className="velvet-timeline-item" key={event.id}>
                  <TimelineMark index={index} />
                  <div>
                    <time dateTime={event.starts_at}>
                      {formatWeddingDate(
                        event.starts_at,
                        language,
                        wedding.timezone,
                      )}
                    </time>
                    <h3>
                      {language === "my"
                        ? event.title_my || event.title_en
                        : event.title_en}
                    </h3>
                  </div>
                </article>
              ))}
              <SatinBow />
            </div>
          </section>
        )}

        {music && (
          <section className="velvet-music">
            <AnemoneFlower />
            <div>
              <p className="eyebrow">
                {language === "my"
                  ? music.alt_my || music.alt_en
                  : music.alt_en}
              </p>
              <audio
                controls
                preload="none"
                src={music.signedUrl}
                aria-label={
                  language === "my"
                    ? music.alt_my || music.alt_en
                    : music.alt_en
                }
              />
            </div>
          </section>
        )}

        {giftInformation && (
          <section className="velvet-gift">
            <div className="velvet-gift-copy">
              <p className="eyebrow">{t.gift}</p>
              <button
                className={`velvet-gift-box${giftOpen ? " is-open" : ""}`}
                type="button"
                aria-expanded={giftOpen}
                onClick={() => setGiftOpen((value) => !value)}
              >
                <span className="velvet-gift-lid" aria-hidden="true" />
                <span className="velvet-gift-body" aria-hidden="true" />
                <SatinBow />
                <span className="velvet-sr-only">
                  {giftOpen ? t.giftClose : t.giftOpen}
                </span>
              </button>
              <button
                type="button"
                className="velvet-gift-toggle"
                aria-expanded={giftOpen}
                onClick={() => setGiftOpen((value) => !value)}
              >
                {giftOpen ? t.giftClose : t.giftOpen}
              </button>
            </div>
            <div className={`velvet-gift-details${giftOpen ? " is-open" : ""}`}>
              <p>{giftInformation}</p>
              <button
                className="velvet-copy-button"
                type="button"
                onClick={copyGiftInformation}
              >
                {t.copyGift}
              </button>
              {showGiftCopyStatus && (
                <p className="velvet-copy-status" role="status">
                  {copyState === "copied" ? t.copied : t.copyFailed}
                </p>
              )}
            </div>
          </section>
        )}

        <section className="velvet-guestbook" id="guestbook">
          <div className="velvet-section-heading">
            <p className="eyebrow">{t.guestbook}</p>
            <h2>{t.guestbookPrompt}</h2>
            <p>{t.guestbookPromptNote}</p>
            <SectionDivider />
          </div>
          {messages.length > 0 ? (
            <div className="velvet-message-list">
              {messages.map((message) => (
                <blockquote key={message.id}>
                  <span aria-hidden="true">“</span>
                  <p>{message.message}</p>
                  <cite>{message.guest_name}</cite>
                </blockquote>
              ))}
            </div>
          ) : (
            <p className="velvet-guestbook-empty">{t.guestbookEmpty}</p>
          )}
          <p className="velvet-reply-note">{t.replyNote}</p>
        </section>
      </main>

      <footer className="velvet-footer">
        <AnemoneFlower />
        <p>{t.withLove}</p>
        <span>{names}</span>
        <p>{t.footer}</p>
      </footer>

      {activeImage && lightboxIndex !== null && (
        <div
          className="velvet-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.galleryTitle}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxIndex(null);
          }}
        >
          <button
            className="velvet-lightbox-close"
            type="button"
            aria-label={t.closePhoto}
            autoFocus
            onClick={() => setLightboxIndex(null)}
          >
            ×
          </button>
          {photos.length > 1 && (
            <button
              className="velvet-lightbox-nav velvet-lightbox-previous"
              type="button"
              aria-label={t.previousPhoto}
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + photos.length) % photos.length,
                )
              }
            >
              ‹
            </button>
          )}
          <figure
            className="velvet-lightbox-figure"
            onTouchStart={(event) => {
              touchStart.current = event.changedTouches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              const start = touchStart.current;
              const end = event.changedTouches[0]?.clientX;
              touchStart.current = null;
              if (start === null || end === undefined || photos.length < 2)
                return;
              const difference = end - start;
              if (Math.abs(difference) < 48) return;
              setLightboxIndex(
                (lightboxIndex + (difference < 0 ? 1 : -1) + photos.length) %
                  photos.length,
              );
            }}
          >
            <div className="velvet-lightbox-image">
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
              <span>
                {lightboxIndex + 1} / {photos.length} {t.photoCount}
              </span>
            </figcaption>
          </figure>
          {photos.length > 1 && (
            <button
              className="velvet-lightbox-nav velvet-lightbox-next"
              type="button"
              aria-label={t.nextPhoto}
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % photos.length)
              }
            >
              ›
            </button>
          )}
        </div>
      )}

      {!coverDismissed && (
        <div
          className={`velvet-cover${opening ? " is-opening" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="velvet-cover-title"
        >
          <div className="velvet-cover-backdrop" aria-hidden="true">
            {coverImage && (
              <Image
                src={coverImage.signedUrl}
                alt=""
                fill
                priority
                sizes="100vw"
                unoptimized
              />
            )}
          </div>
          <div className="velvet-envelope">
            <span className="velvet-envelope-flap" aria-hidden="true" />
            <span className="velvet-envelope-front" aria-hidden="true" />
            <div className="velvet-invitation-card">
              <AnemoneFlower />
              <p className="eyebrow">{t.invitation}</p>
              <h2 id="velvet-cover-title">{names}</h2>
              {wedding.wedding_date && (
                <p>
                  {formatWeddingDate(
                    wedding.wedding_date,
                    language,
                    wedding.timezone,
                  )}
                </p>
              )}
            </div>
            <SatinBow />
          </div>
          <div className="velvet-cover-actions">
            <button
              className="velvet-open-button"
              type="button"
              onClick={() => setOpening(true)}
              disabled={opening}
              autoFocus
            >
              {t.openInvitation}
            </button>
            <button
              className="velvet-skip-button"
              type="button"
              onClick={dismissCover}
            >
              {t.skip}
            </button>
            <LanguageSwitch
              language={language}
              label={t.language}
              onChange={setLanguage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
