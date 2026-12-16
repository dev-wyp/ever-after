"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useActionState } from "react";
import { submitPublicRsvpAction } from "@/app/dashboard/actions";
import type { ActionState } from "@/lib/validation";
import type { PublicWeddingProps } from "./public-wedding";
import { LanguageSwitch, type PublicLanguage } from "./language-switch";
import { localizedText, safeDirectionsUrl } from "./public-wedding-utils";

const copy = {
  en: {
    language: "Choose language",
    coverLabel: "Wedding invitation",
    openingHint: "A celebration, sealed with love",
    familyEyebrow: "Together with our families",
    storyEyebrow: "Two lives, one story",
    storyTitle: "Our story",
    footerMessage: "Thank you for being part of our story.",
    invites: "Cordially Invites",
    open: "Open",
    ceremony: "Ceremony Info",
    gallery: "Photo Gallery",
    galleryEyebrow: "Little moments, kept forever",
    galleryPosition: "Photograph",
    reception: "Reception Info",
    receptionAt: "The reception will take place at:",
    countdown: "Countdown",
    days: "days",
    hours: "hours",
    minutes: "min",
    seconds: "sec",
    started: "The celebration has begun.",
    calendar: "Add to Calendar",
    confirm: "Confirm attendance",
    confirmNote: "Please let us know if you can join us.",
    rsvpTitle: "Will you join us?",
    rsvpQuestion: "Can you attend?",
    rsvpYes: "Joyfully accept",
    rsvpNo: "Sorry, I can’t attend",
    rsvpName: "Your name",
    rsvpCount: "Number of people attending",
    rsvpSubmit: "Send RSVP",
    rsvpPending: "Sending…",
    rsvpSuccess: "Thank you. Your reply has been received.",
    rsvpError: "We couldn’t save your reply. Please try again.",
    rsvpUnavailable: "This invitation is not available for replies right now.",
    rsvpRateLimited: "Please wait a few minutes before trying again.",
    rsvpClose: "Close attendance form",
    giftQrAlt: "Gift payment QR code",
    giftQrTitle: "Send a gift",
    giftQrPending: "Gift payment QR will be added soon.",
    venue: "Wedding Reception Venue",
    venuePending: "Venue details will be shared soon.",
    directions: "Get directions",
    mapTitle: "Map to the celebration venue",
    dress: "Dress Code",
    schedule: "Wedding Day Schedule",
    guestbook: "Guestbook",
    send: "Send wishes",
    sendNote: "Use the guestbook link in your invitation to leave a note.",
    emptyGuestbook: "Kind words will appear here.",
    gift: "Gift Box",
    tap: "Tap to open",
    giftClose: "Close the gift box",
    giftEmpty: "Your presence would be the greatest gift we could receive.",
    copyGift: "Copy gift details",
    copied: "Gift details copied",
    copyFailed: "Could not copy. Please select and copy the details.",
    openPhoto: "Open photograph",
    closePhoto: "Close photograph",
    previousPhoto: "Previous photograph",
    nextPhoto: "Next photograph",
    music: "Play our song",
    pause: "Pause our song",
    musicError: "Music could not be played. Please try again.",
    volume: "Music volume",
    autoScroll: "Start gentle auto-scroll",
    pauseScroll: "Pause auto-scroll",
    resumeScroll: "Resume auto-scroll",
    backToTop: "Return to top",
    controls: "Invitation controls",
    palette: "Celebration palette",
    wine: "Wine",
    champagne: "Champagne",
    ivory: "Ivory",
    at: "At",
  },
  my: {
    language: "ဘာသာစကားရွေးရန်",
    coverLabel: "မင်္ဂလာဖိတ်စာ",
    openingHint: "မေတ္တာဖြင့် တံဆိပ်ခတ်ထားသော မင်္ဂလာပွဲ",
    familyEyebrow: "မိသားစုများနှင့်အတူ",
    storyEyebrow: "ဘဝနှစ်ခု၊ ဇာတ်လမ်းတစ်ပုဒ်",
    storyTitle: "တို့ရဲ့ ဇာတ်လမ်း",
    footerMessage: "တို့ရဲ့ ဇာတ်လမ်းတွင် ပါဝင်ပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်။",
    invites: "လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်",
    open: "ဖွင့်ရန်",
    ceremony: "မင်္ဂလာအခမ်းအနား",
    gallery: "ဓာတ်ပုံများ",
    galleryEyebrow: "အမှတ်တရဖြစ်နေမည့် အခိုက်အတန့်လေးများ",
    galleryPosition: "ဓာတ်ပုံ",
    reception: "ဧည့်ခံပွဲ",
    receptionAt: "ဧည့်ခံပွဲ ကျင်းပမည့်နေရာ",
    countdown: "ကျန်ရှိချိန်",
    days: "ရက်",
    hours: "နာရီ",
    minutes: "မိနစ်",
    seconds: "စက္ကန့်",
    started: "မင်္ဂလာပွဲ စတင်ပါပြီ။",
    calendar: "ပြက္ခဒိန်ထဲသို့ ထည့်ရန်",
    confirm: "တက်ရောက်မှု အတည်ပြုရန်",
    confirmNote: "ကြွရောက်နိုင်မနိုင်ကို အသိပေးပါရန်။",
    rsvpTitle: "တက်ရောက်နိုင်ပါမည်လား။",
    rsvpQuestion: "တက်ရောက်နိုင်ပါသလား။",
    rsvpYes: "တက်ရောက်ပါမည်",
    rsvpNo: "မတက်ရောက်နိုင်ပါ",
    rsvpName: "အမည်",
    rsvpCount: "တက်ရောက်မည့် ဦးရေ",
    rsvpSubmit: "အကြောင်းပြန်ရန်",
    rsvpPending: "ပေးပို့နေပါသည်…",
    rsvpSuccess: "ကျေးဇူးတင်ပါသည်။ သင့်အကြောင်းပြန်ချက်ကို လက်ခံရရှိပါပြီ။",
    rsvpError: "အကြောင်းပြန်ချက်ကို သိမ်းဆည်း၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    rsvpUnavailable: "ယခုအချိန်တွင် ဤဖိတ်စာကို အကြောင်းပြန်၍မရပါ။",
    rsvpRateLimited: "မိနစ်အနည်းငယ်စောင့်ပြီးမှ ထပ်မံကြိုးစားပါ။",
    rsvpClose: "တက်ရောက်မှုဖောင်ကို ပိတ်ရန်",
    giftQrAlt: "လက်ဆောင်ပေးပို့ရန် QR ကုဒ်",
    giftQrTitle: "လက်ဆောင်ပေးပို့ရန်",
    giftQrPending: "လက်ဆောင်ငွေပေးချေမှု QR ကို မကြာမီ ထည့်ပေးပါမည်။",
    venue: "ဧည့်ခံပွဲကျင်းပရာ နေရာ",
    venuePending: "ကျင်းပမည့်နေရာကို မကြာမီ အသိပေးပါမည်။",
    directions: "လမ်းညွှန်ကြည့်ရန်",
    mapTitle: "မင်္ဂလာပွဲကျင်းပရာနေရာ၏ မြေပုံ",
    dress: "ဝတ်စားဆင်ယင်မှု",
    schedule: "နေ့စဉ်အစီအစဉ်",
    guestbook: "ဧည့်သည်စာအုပ်",
    send: "ဆုမွန်ပေးပို့ရန်",
    sendNote: "စာတိုပေးပို့ရန် ဖိတ်စာထဲရှိ ဧည့်သည်စာအုပ်လင့်ခ်ကို အသုံးပြုပါ။",
    emptyGuestbook: "ဆုမွန်ကောင်းများ ဤနေရာတွင် ပေါ်လာပါမည်။",
    gift: "လက်ဆောင်သေတ္တာ",
    tap: "ဖွင့်ရန် နှိပ်ပါ",
    giftClose: "လက်ဆောင်သေတ္တာကို ပိတ်ရန်",
    giftEmpty: "ကြွရောက်ချီးမြှင့်ခြင်းသည် အကောင်းဆုံးလက်ဆောင် ဖြစ်ပါသည်။",
    copyGift: "လက်ဆောင်အချက်အလက်ကို ကူးရန်",
    copied: "လက်ဆောင်အချက်အလက်ကို ကူးယူပြီးပါပြီ",
    copyFailed: "ကူးယူ၍မရပါ။ အချက်အလက်ကို ရွေးချယ်ပြီး ကူးယူပါ။",
    openPhoto: "ဓာတ်ပုံကို ဖွင့်ကြည့်ရန်",
    closePhoto: "ဓာတ်ပုံကို ပိတ်ရန်",
    previousPhoto: "ယခင်ဓာတ်ပုံ",
    nextPhoto: "နောက်ဓာတ်ပုံ",
    music: "သီချင်းဖွင့်ရန်",
    pause: "သီချင်းရပ်ရန်",
    musicError: "သီချင်းဖွင့်၍မရပါ။ ထပ်မံကြိုးစားပါ။",
    volume: "သီချင်းအသံအတိုးအကျယ်",
    autoScroll: "အလိုအလျောက် ဆက်လက်ကြည့်ရန်",
    pauseScroll: "အလိုအလျောက် ဆက်လက်ကြည့်ခြင်းကို ရပ်ရန်",
    resumeScroll: "အလိုအလျောက် ဆက်လက်ကြည့်ခြင်းကို ပြန်စရန်",
    backToTop: "စာမျက်နှာထိပ်သို့ ပြန်သွားရန်",
    controls: "ဖိတ်စာထိန်းချုပ်မှုများ",
    palette: "မင်္ဂလာပွဲအရောင်များ",
    wine: "ဝိုင်နီရောင်",
    champagne: "ရှန်ပိန်ရောင်",
    ivory: "ဆင်စွယ်ရောင်",
    at: "အချိန်",
  },
} satisfies Record<PublicLanguage, Record<string, string>>;

const idleRsvpState: ActionState = { status: "idle" };

function splitCoupleNames(names: string): [string, string] {
  const parts = names
    .split(/\s*(?:&|နှင့်|and)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts.slice(1).join(" & ")];
  return [names, ""];
}

function familyColumns(value: string): string[][] {
  return value
    .split("|")
    .map((column) =>
      column
        .split(/[;\n]/)
        .map((line) => line.trim())
        .filter(Boolean),
    )
    .filter((column) => column.length > 0);
}

function getCalendarParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone,
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

function clockLabel(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(new Date(value));
}

function calendarStamp(date: Date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function googleCalendarUrl({
  weddingDate,
  firstEvent,
  lastEvent,
  names,
  venue,
  address,
}: {
  weddingDate: string | null;
  firstEvent: string | null;
  lastEvent: string | null;
  names: string;
  venue: string;
  address: string;
}) {
  const start = new Date(firstEvent ?? weddingDate ?? "");
  if (!Number.isFinite(start.getTime())) return null;
  const end = new Date(lastEvent ?? start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: names,
    dates: `${calendarStamp(start)}/${calendarStamp(end)}`,
  });
  if (venue || address) {
    params.set("location", [venue, address].filter(Boolean).join(", "));
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function Anemone({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 180"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="#6d2040">
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(40 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(80 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(120 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(160 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(200 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(240 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(280 90 90)" />
        <path d="M90 18c10 14 8 28 0 36-8-8-10-22 0-36z" transform="rotate(320 90 90)" />
      </g>
      <g fill="#4c142c">
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(45 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(90 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(135 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(180 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(225 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(270 90 90)" />
        <path d="M90 34c7 12 6 22 0 28-6-6-7-16 0-28z" transform="rotate(315 90 90)" />
      </g>
      <circle cx="90" cy="90" r="24" fill="#140e10" />
      <circle cx="90" cy="90" r="16" fill="#2a1c18" />
      <g fill="#120c0e">
        <circle cx="80" cy="84" r="2.4" />
        <circle cx="98" cy="82" r="2.1" />
        <circle cx="90" cy="98" r="2.3" />
        <circle cx="76" cy="96" r="1.7" />
        <circle cx="102" cy="94" r="1.8" />
        <circle cx="88" cy="78" r="1.5" />
      </g>
    </svg>
  );
}

function RoseBloom({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`silk-rose-bloom ${className}`}
      viewBox="0 0 180 180"
      aria-hidden="true"
      focusable="false"
    >
      <path className="silk-rose-leaf" d="M88 122c-30 3-47 21-49 43 26 0 43-13 49-43Zm7 4c27-18 49-14 66 1-17 19-40 22-66-1Z" />
      <path className="silk-rose-stem" d="M91 125c0 18-2 29-8 42" />
      <path className="silk-rose-petal silk-rose-petal--outer" d="M90 111c-35 0-62-24-58-53 3-20 21-34 41-28 8-21 32-24 45-7 21-3 38 13 34 34-2 29-27 54-62 54Z" />
      <path className="silk-rose-petal silk-rose-petal--middle" d="M91 106c-25 0-43-17-39-37 3-15 15-23 28-17 7-15 25-17 34-5 15-2 26 10 23 25-2 19-21 34-46 34Z" />
      <path className="silk-rose-petal silk-rose-petal--inner" d="M91 99c-15 0-25-10-22-22 2-9 9-13 17-9 4-9 14-10 20-3 9-1 15 6 13 15-1 11-13 19-28 19Z" />
      <path className="silk-rose-heart" d="M91 91c-9-5-10-13-5-17 4-3 8-1 10 3 3-4 8-5 11-1 4 6-2 13-16 15Z" />
      <path className="silk-rose-vein" d="M45 57c17 5 28 16 35 32M127 52c-14 8-23 19-29 34" />
    </svg>
  );
}

function HeartMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`silk-heart-mark ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.4Z" />
    </svg>
  );
}

function SilkRibbon({ flip = false }: { flip?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`silk-ribbon-art${flip ? " silk-ribbon-art--flip" : ""}`}
      viewBox="0 0 900 210"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-satin`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b0710" />
            <stop offset="28%" stopColor="#8b2941" />
            <stop offset="46%" stopColor="#e9c39d" />
            <stop offset="58%" stopColor="#64182e" />
            <stop offset="100%" stopColor="#26050d" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id}-satin)`}
        d="M-40 96C70 40 140 150 250 108S430 20 540 78s150 96 250 40c40-22 90-10 150 18v46c-70-30-120-8-190 24S590 210 470 150 300 40 190 96 40 170-40 132Z"
      />
      <path
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.2"
        d="M-20 92C100 150 170 40 300 74s160 70 290 18"
      />
    </svg>
  );
}

function ThreadLines() {
  return (
    <svg
      className="silk-threads"
      viewBox="0 0 120 640"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18 0c40 80 8 120 46 190s-20 110 8 180 30 120-8 190" />
      <path d="M42 20c28 70-8 130 24 200s8 130-16 210" />
      <path d="M8 40c36 90 20 150 48 230" />
    </svg>
  );
}

function DateStack({
  value,
  endsAt,
  timeZone,
  language,
  atLabel,
}: {
  value: string;
  endsAt?: string | null;
  timeZone: string;
  language: PublicLanguage;
  atLabel: string;
}) {
  const date = new Date(value);
  const locale = language === "my" ? "my-MM" : "en-US";
  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone,
  })
    .format(date)
    .toUpperCase();
  const day = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    timeZone,
  }).format(date);
  const month = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone,
  })
    .format(date)
    .toUpperCase();
  const year = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    timeZone,
  }).format(date);
  return (
    <div className="silk-date-stack">
      <span className="silk-date-time">
        {atLabel ? `${atLabel} ` : ""}
        {clockLabel(value, timeZone)}
        {endsAt && ` – ${clockLabel(endsAt, timeZone)}`}
      </span>
      <span className="silk-date-weekday">{weekday}</span>
      <strong>{day}</strong>
      <span>
        {month}
        <i>{year}</i>
      </span>
    </div>
  );
}

export function SilkRibbonTemplate({
  wedding,
  events,
  messages,
  story,
  media,
  music,
  musicTracks,
  giftQrCodeUrl,
  theme,
}: PublicWeddingProps) {
  const [language, setLanguage] = useState<PublicLanguage>("en");
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [rsvpAttendance, setRsvpAttendance] = useState<"yes" | "no">("yes");
  const [rsvpAttendeeCount, setRsvpAttendeeCount] = useState(1);
  const [rsvpState, rsvpFormAction, rsvpPending] = useActionState(
    submitPublicRsvpAction,
    idleRsvpState,
  );
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const [volume, setVolume] = useState(0.35);
  const [autoScrolling, setAutoScrolling] = useState(false);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthContextRef = useRef<AudioContext | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthStepRef = useRef(0);
  const giftTriggerRef = useRef<HTMLButtonElement | null>(null);
  const giftCloseRef = useRef<HTMLButtonElement | null>(null);
  const giftDialogRef = useRef<HTMLDivElement | null>(null);
  const rsvpTriggerRef = useRef<HTMLButtonElement | null>(null);
  const rsvpCloseRef = useRef<HTMLButtonElement | null>(null);
  const rsvpDialogRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLSpanElement | null>(null);
  const cursorFollowerRef = useRef<HTMLSpanElement | null>(null);
  const cursorFrameRef = useRef<number | null>(null);
  const clickTimersRef = useRef<number[]>([]);
  const autoScrollFrameRef = useRef<number | null>(null);
  const autoScrollTimeoutRef = useRef<number | null>(null);
  const autoScrollActiveRef = useRef(false);
  const autoScrollInitiatedRef = useRef(false);
  const resumeAutoScrollAfterVisibilityRef = useRef(false);
  const musicFadeFrameRef = useRef<number | null>(null);
  const resumeMusicAfterVisibilityRef = useRef(false);
  const lightboxReturnFocus = useRef<HTMLButtonElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxSwipeStartXRef = useRef<number | null>(null);
  const t = copy[language];
  const availableTracks = useMemo(
    () => (musicTracks?.length ? musicTracks : music ? [music] : []),
    [music, musicTracks],
  );
  const content = language === "en" ? wedding.content_en : wedding.content_my;
  const names =
    localizedText(content, "couple_names") ||
    (language === "en" ? "Wai Yan Phyo & Eaindray Moe Sett" : "ဇနီးမောင်နှံ");
  const [firstName, secondName] = splitCoupleNames(names);
  const invitation = localizedText(content, "invitation");
  const storyContent = story
    ? language === "en"
      ? story.content_en
      : story.content_my
    : null;
  const storyBody = localizedText(storyContent, "body");
  const announcement =
    localizedText(content, "family_announcement") || storyBody || invitation;
  const parents = familyColumns(localizedText(content, "family_names"));
  const dressCode = localizedText(content, "dress_code");
  const giftInformation = localizedText(content, "gift_information");
  const photos = media.filter((item) => item.media_type === "image");
  const heroPhotos = photos.slice(0, 2);
  const receptionEvent =
    events.find(
      (event) =>
        /reception/i.test(event.title_en) || event.title_my.includes("ဧည့်ခံ"),
    ) ?? (events.length > 1 ? events[events.length - 1] : events[0]);
  const venueName = receptionEvent
    ? language === "my"
      ? receptionEvent.venue_name_my || receptionEvent.venue_name_en
      : receptionEvent.venue_name_en
    : "";
  const venueAddress = receptionEvent?.address ?? "";
  const mapQuery = [venueName, venueAddress].filter(Boolean).join(", ");
  const directionsUrl =
    (receptionEvent && safeDirectionsUrl(receptionEvent.directions_url)) ||
    (mapQuery
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`
      : null);
  const calendarUrl = googleCalendarUrl({
    weddingDate: wedding.wedding_date,
    firstEvent: events[0]?.starts_at ?? null,
    lastEvent: events[events.length - 1]?.ends_at ?? null,
    names,
    venue: venueName,
    address: venueAddress,
  });
  const coverDate = wedding.wedding_date
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: wedding.timezone,
      }).format(new Date(wedding.wedding_date))
    : "";
  const targetTime = wedding.wedding_date
    ? new Date(wedding.wedding_date).getTime()
    : null;
  const remainingSeconds =
    targetTime === null || currentTime === null
      ? null
      : Math.max(0, Math.floor((targetTime - currentTime) / 1000));
  const countdownLine = useMemo(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return null;
    const days = Math.floor(remainingSeconds / 86400);
    const hours = Math.floor((remainingSeconds % 86400) / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;
    return `${days} ${t.days} ${hours} ${t.hours} ${minutes} ${t.minutes} ${seconds} ${t.seconds}`;
  }, [remainingSeconds, t.days, t.hours, t.minutes, t.seconds]);
  const dateParts =
    wedding.wedding_date && targetTime !== null
      ? getCalendarParts(new Date(targetTime), wedding.timezone)
      : null;
  const calendarDays = dateParts
    ? Array.from(
        { length: new Date(Date.UTC(dateParts.year, dateParts.month, 0)).getUTCDate() },
        (_, index) => index + 1,
      )
    : [];
  const calendarLeadingDays = dateParts
    ? (new Date(Date.UTC(dateParts.year, dateParts.month - 1, 1)).getUTCDay() +
        6) %
      7
    : 0;
  const calendarMonth = dateParts
    ? new Intl.DateTimeFormat(language === "my" ? "my-MM" : "en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(dateParts.year, dateParts.month - 1, 15, 12)))
    : "";
  const weekDays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const activeImage =
    lightboxIndex === null ? null : (photos[lightboxIndex] ?? null);

  const updateAutoScroll = useCallback((active: boolean) => {
    autoScrollActiveRef.current = active;
    setAutoScrolling(active);
  }, []);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollTimeoutRef.current !== null) {
      window.clearTimeout(autoScrollTimeoutRef.current);
      autoScrollTimeoutRef.current = null;
    }
    updateAutoScroll(false);
  }, [updateAutoScroll]);

  const fadeAudioVolume = useCallback(
    (targetVolume: number, onComplete?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (musicFadeFrameRef.current !== null) {
        window.cancelAnimationFrame(musicFadeFrameRef.current);
      }
      const startVolume = audio.volume;
      const startTime = performance.now();
      const fade = (time: number) => {
        const progress = Math.max(0, Math.min(1, (time - startTime) / 550));
        audio.volume = startVolume + (targetVolume - startVolume) * progress;
        if (progress < 1) {
          musicFadeFrameRef.current = window.requestAnimationFrame(fade);
          return;
        }
        musicFadeFrameRef.current = null;
        onComplete?.();
      };
      musicFadeFrameRef.current = window.requestAnimationFrame(fade);
    },
    [],
  );

  const playSynthMusic = useCallback(async () => {
    let context = synthContextRef.current;
    if (!context) {
      context = new AudioContext();
      synthContextRef.current = context;
      const master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      synthGainRef.current = master;
    }
    await context.resume();
    const master = synthGainRef.current;
    if (!master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setValueAtTime(master.gain.value, context.currentTime);
    master.gain.linearRampToValueAtTime(volume * 0.22, context.currentTime + 0.8);
    const chords = [
      [261.63, 329.63, 392, 493.88],
      [220, 261.63, 329.63, 392],
      [174.61, 220, 261.63, 329.63],
      [196, 246.94, 293.66, 392],
    ];
    const playNote = () => {
      if (context!.state !== "running") return;
      const step = synthStepRef.current++;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const frequency = chord[step % 4];
      const start = context!.currentTime + 0.03;
      const oscillator = context!.createOscillator();
      const noteGain = context!.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.exponentialRampToValueAtTime(0.17, start + 0.035);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 1.7);
      oscillator.connect(noteGain);
      noteGain.connect(master);
      oscillator.start(start);
      oscillator.stop(start + 1.75);
    };
    playNote();
    if (synthTimerRef.current === null) {
      synthTimerRef.current = window.setInterval(playNote, 620);
    }
    setMusicError("");
    setPlaying(true);
  }, [volume]);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) {
      try {
        await playSynthMusic();
      } catch {
        setPlaying(false);
        setMusicError(t.musicError);
      }
      return;
    }
    audio.volume = 0;
    try {
      await audio.play();
      setMusicError("");
      setPlaying(true);
      fadeAudioVolume(volume);
    } catch {
      setPlaying(false);
      setMusicError(t.musicError);
    }
  }, [fadeAudioVolume, playSynthMusic, t.musicError, volume]);

  const openInvitation = useCallback(() => {
    if (opening || opened) return;
    if (availableTracks.length > 0) {
      const randomTrack =
        availableTracks[Math.floor(Math.random() * availableTracks.length)];
      if (audioRef.current) audioRef.current.src = randomTrack.signedUrl;
    }
    void playMusic();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setOpened(true);
      return;
    }
    setOpening(true);
    window.setTimeout(() => setOpened(true), 1450);
  }, [availableTracks, opened, opening, playMusic]);

  function toggleAutoScroll() {
    resumeAutoScrollAfterVisibilityRef.current = false;
    if (autoScrollActiveRef.current) {
      stopAutoScroll();
      return;
    }
    stopAutoScroll();
    autoScrollInitiatedRef.current = true;
    updateAutoScroll(true);
  }

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!opened || !mainRef.current) return;
    const revealItems = mainRef.current.querySelectorAll<HTMLElement>(
      ".silk-hero, .silk-section, .silk-footer",
    );
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      revealItems.forEach((item) => item.classList.add("silk-reveal-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("silk-reveal-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );
    revealItems.forEach((item) => {
      item.classList.add("silk-reveal-pending");
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, [opened]);

  useEffect(() => {
    if (!opened) return;
    if (
      !document.hidden &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      autoScrollTimeoutRef.current = window.setTimeout(() => {
        autoScrollTimeoutRef.current = null;
        autoScrollInitiatedRef.current = true;
        updateAutoScroll(true);
      }, 2000);
    }

    const pauseForInteraction = () => {
      resumeAutoScrollAfterVisibilityRef.current = false;
      stopAutoScroll();
    };
    const pauseForPointer = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(".silk-auto-scroll-toggle, .silk-scroll-top")
      ) {
        return;
      }
      pauseForInteraction();
    };
    const pauseForFocus = (event: FocusEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.matches("input, textarea, select, [contenteditable='true']")
      ) {
        pauseForInteraction();
      }
    };
    const pauseWhenHidden = () => {
      if (document.hidden) {
        resumeAutoScrollAfterVisibilityRef.current =
          autoScrollActiveRef.current;
        stopAutoScroll();
      } else if (resumeAutoScrollAfterVisibilityRef.current) {
        resumeAutoScrollAfterVisibilityRef.current = false;
        updateAutoScroll(true);
      }
    };

    document.addEventListener("pointerdown", pauseForPointer, true);
    document.addEventListener("touchstart", pauseForInteraction, {
      capture: true,
      passive: true,
    });
    document.addEventListener("wheel", pauseForInteraction, {
      capture: true,
      passive: true,
    });
    document.addEventListener("keydown", pauseForInteraction, true);
    document.addEventListener("focusin", pauseForFocus, true);
    document.addEventListener("visibilitychange", pauseWhenHidden);

    return () => {
      if (autoScrollTimeoutRef.current !== null) {
        window.clearTimeout(autoScrollTimeoutRef.current);
        autoScrollTimeoutRef.current = null;
      }
      autoScrollActiveRef.current = false;
      document.removeEventListener("pointerdown", pauseForPointer, true);
      document.removeEventListener("touchstart", pauseForInteraction, true);
      document.removeEventListener("wheel", pauseForInteraction, true);
      document.removeEventListener("keydown", pauseForInteraction, true);
      document.removeEventListener("focusin", pauseForFocus, true);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [opened, stopAutoScroll, updateAutoScroll]);

  useEffect(() => {
    if (!opened || !autoScrolling) return;
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    let previousFrameTime = 0;
    const scroll = (time: number) => {
      if (document.hidden) {
        autoScrollFrameRef.current = null;
        return;
      }
      const elapsed = previousFrameTime
        ? Math.min(time - previousFrameTime, 64)
        : 0;
      previousFrameTime = time;
      const maxScroll = root.scrollHeight - window.innerHeight;
      if (maxScroll <= 0 || window.scrollY >= maxScroll - 1) {
        autoScrollFrameRef.current = null;
        stopAutoScroll();
        return;
      }
      window.scrollTo(
        0,
        Math.min(maxScroll, window.scrollY + (20 * elapsed) / 1000),
      );
      autoScrollFrameRef.current = window.requestAnimationFrame(scroll);
    };
    autoScrollFrameRef.current = window.requestAnimationFrame(scroll);
    return () => {
      if (autoScrollFrameRef.current !== null) {
        window.cancelAnimationFrame(autoScrollFrameRef.current);
        autoScrollFrameRef.current = null;
      }
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, [autoScrolling, opened, stopAutoScroll]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
    if (synthGainRef.current && synthContextRef.current) {
      synthGainRef.current.gain.setTargetAtTime(
        volume * 0.22,
        synthContextRef.current.currentTime,
        0.08,
      );
    }
  }, [music, volume]);

  useEffect(() => {
    const handleVisibility = () => {
      const audio = audioRef.current;
      if (document.hidden) {
        resumeMusicAfterVisibilityRef.current = audio
          ? !audio.paused
          : synthContextRef.current?.state === "running";
        if (audio && !audio.paused) {
          fadeAudioVolume(0, () => {
            audio.pause();
            audio.volume = volume;
            setPlaying(false);
          });
        } else if (synthContextRef.current?.state === "running") {
          void synthContextRef.current.suspend().then(() => setPlaying(false));
        }
      } else if (resumeMusicAfterVisibilityRef.current) {
        resumeMusicAfterVisibilityRef.current = false;
        void playMusic();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [fadeAudioVolume, music, playMusic, volume]);

  useEffect(() => {
    if (!giftOpen) return;
    document.body.style.overflow = "hidden";
    giftCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGiftOpen(false);
      if (event.key === "Tab") {
        const controls = giftDialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    const trigger = giftTriggerRef.current;
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [giftOpen]);

  useEffect(() => {
    if (!rsvpOpen) return;
    const previousOverflow = document.body.style.overflow;
    rsvpCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRsvpOpen(false);
      if (event.key !== "Tab") return;
      const controls = rsvpDialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    };
    const trigger = rsvpTriggerRef.current;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [rsvpOpen]);

  useEffect(
    () => () => {
      if (musicFadeFrameRef.current !== null) {
        window.cancelAnimationFrame(musicFadeFrameRef.current);
      }
      if (synthTimerRef.current !== null) {
        window.clearInterval(synthTimerRef.current);
      }
      audioRef.current?.pause();
      void synthContextRef.current?.close();
    },
    [],
  );

  useEffect(() => {
    const root = rootRef.current;
    const dot = cursorDotRef.current;
    const follower = cursorFollowerRef.current;
    if (
      !root ||
      !dot ||
      !follower ||
      !window.matchMedia("(pointer: fine) and (hover: hover)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    root.classList.add("silk-cursor-enabled");
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    const followCursor = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      follower.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) < 0.5) {
        cursorFrameRef.current = null;
        return;
      }
      cursorFrameRef.current = window.requestAnimationFrame(followCursor);
    };
    const moveCursor = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      root.classList.add("silk-cursor-visible");
      root.style.setProperty(
        "--silk-parallax-x",
        `${((event.clientX / window.innerWidth) - 0.5) * 1.5}deg`,
      );
      root.style.setProperty(
        "--silk-parallax-y",
        `${((event.clientY / window.innerHeight) - 0.5) * -1.5}deg`,
      );
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      const target = event.target;
      follower.classList.toggle(
        "is-hovering",
        target instanceof Element &&
          Boolean(target.closest("a, button, input, textarea, select")),
      );
      if (cursorFrameRef.current === null) {
        cursorFrameRef.current = window.requestAnimationFrame(followCursor);
      }
    };
    const leaveCursor = () => {
      root.classList.remove("silk-cursor-visible");
      root.style.setProperty("--silk-parallax-x", "0deg");
      root.style.setProperty("--silk-parallax-y", "0deg");
      follower.classList.remove("is-hovering");
    };
    const showClickRipple = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const ripple = document.createElement("span");
      ripple.className = "silk-click-ripple";
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      root.appendChild(ripple);
      const timer = window.setTimeout(() => {
        ripple.remove();
        clickTimersRef.current = clickTimersRef.current.filter(
          (existing) => existing !== timer,
        );
      }, 750);
      clickTimersRef.current.push(timer);
    };

    root.addEventListener("pointermove", moveCursor);
    root.addEventListener("pointerleave", leaveCursor);
    root.addEventListener("pointerdown", showClickRipple);
    return () => {
      root.classList.remove("silk-cursor-enabled", "silk-cursor-visible");
      root.style.removeProperty("--silk-parallax-x");
      root.style.removeProperty("--silk-parallax-y");
      root.removeEventListener("pointermove", moveCursor);
      root.removeEventListener("pointerleave", leaveCursor);
      root.removeEventListener("pointerdown", showClickRipple);
      if (cursorFrameRef.current !== null) {
        window.cancelAnimationFrame(cursorFrameRef.current);
      }
      clickTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      root.querySelectorAll(".silk-click-ripple").forEach((ripple) => {
        ripple.remove();
      });
    };
  }, []);

  useEffect(() => {
    if (!opened) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    lightboxCloseRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") {
        setLightboxIndex((index) =>
          index === null ? index : (index + 1) % photos.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setLightboxIndex((index) =>
          index === null ? index : (index - 1 + photos.length) % photos.length,
        );
      }
      if (event.key === "Tab") {
        const buttons =
          lightboxDialogRef.current?.querySelectorAll<HTMLButtonElement>(
            "button:not(:disabled)",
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
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      lightboxReturnFocus.current?.focus();
    };
  }, [lightboxIndex, photos.length]);

  async function copyGift() {
    try {
      await navigator.clipboard.writeText(giftInformation);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) {
      const context = synthContextRef.current;
      if (context?.state === "running") {
        void context.suspend().then(() => setPlaying(false));
      } else {
        void playMusic();
      }
      return;
    }
    if (audio.paused) {
      void playMusic();
    } else {
      fadeAudioVolume(0, () => {
        audio.pause();
        audio.volume = volume;
        setPlaying(false);
      });
    }
  }

  function onGalleryScroll() {
    const strip = galleryRef.current;
    if (!strip) return;
    const slides = [...strip.children] as HTMLElement[];
    const stripCenter = strip.getBoundingClientRect().left + strip.clientWidth / 2;
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    slides.forEach((slide, index) => {
      const slideCenter =
        slide.getBoundingClientRect().left + slide.clientWidth / 2;
      const delta = Math.abs(slideCenter - stripCenter);
      if (delta < distance) {
        distance = delta;
        closest = index;
      }
    });
    setGalleryIndex(closest);
  }

  function goToGalleryPhoto(index: number) {
    const strip = galleryRef.current;
    if (!strip || photos.length === 0) return;
    const nextIndex = (index + photos.length) % photos.length;
    const slide = strip.children[nextIndex] as HTMLElement | undefined;
    if (!slide) return;
    const stripRect = strip.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    strip.scrollTo({
      left:
        strip.scrollLeft +
        slideRect.left -
        stripRect.left -
        (strip.clientWidth - slide.clientWidth) / 2,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    setGalleryIndex(nextIndex);
  }

  return (
    <div
      ref={rootRef}
      className={`silk-ribbon theme-${theme.palette} font-${theme.font}`}
      data-theme={theme.palette}
    >
      {!opened && (
        <div
          className={`silk-cover${opening ? " silk-cover--opening" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-busy={opening}
          aria-label={t.coverLabel}
        >
          <div className="silk-cover-toolbar">
            <LanguageSwitch
              language={language}
              label={t.language}
              onChange={setLanguage}
            />
          </div>
          <div className="silk-cover-card">
            <RoseBloom className="silk-cover-flower silk-cover-flower--top" />
            <RoseBloom className="silk-cover-flower silk-cover-flower--bottom" />
            <span className="silk-cover-heart silk-cover-heart--one" aria-hidden="true">♡</span>
            <span className="silk-cover-heart silk-cover-heart--two" aria-hidden="true">♡</span>
            <p className="silk-cover-kicker">{t.openingHint}</p>
            <h1 className={`silk-cover-names${names.length > 23 ? " silk-names--long" : ""}`}>
              <span>{firstName}</span>
              {secondName && <i>&</i>}
              {secondName && <span>{secondName}</span>}
            </h1>
            <div
              className={`silk-envelope-scene${opening ? " silk-envelope-scene--opening" : ""}`}
            >
              <div className="silk-envelope">
                <span className="silk-envelope-paper" aria-hidden="true">
                  <small>{t.invites}</small>
                  <strong>{firstName} {secondName && `& ${secondName}`}</strong>
                  {coverDate && <i>{coverDate}</i>}
                </span>
                <span className="silk-envelope-back" aria-hidden="true" />
                <span
                  className="silk-envelope-fold silk-envelope-fold--left"
                  aria-hidden="true"
                />
                <span
                  className="silk-envelope-fold silk-envelope-fold--right"
                  aria-hidden="true"
                />
                <span
                  className="silk-envelope-fold silk-envelope-fold--bottom"
                  aria-hidden="true"
                />
                <span className="silk-envelope-flap" aria-hidden="true" />
                <span className="silk-envelope-ribbon" aria-hidden="true" />
                <button
                  type="button"
                  className="silk-envelope-seal"
                  onClick={openInvitation}
                  aria-label={t.open}
                  disabled={opening}
                >
                  <HeartMark />
                </button>
              </div>
            </div>
            <div className="silk-cover-rule" aria-hidden="true">
              <span />
              <HeartMark />
              <span />
            </div>
            {coverDate && <p className="silk-cover-date">{coverDate}</p>}
            <p className="silk-cover-invites">{t.invites}</p>
            <button
              type="button"
              className="silk-open"
              onClick={openInvitation}
              disabled={opening}
            >
              {t.open}
              <HeartMark />
            </button>
          </div>
        </div>
      )}

      {opened && (
      <main
        className="silk-frame"
        ref={mainRef}
        tabIndex={-1}
        aria-hidden={!opened}
        inert={!opened}
      >
        <div className="silk-page-lang">
          <LanguageSwitch
            language={language}
            label={t.language}
            onChange={setLanguage}
          />
        </div>
        <header className="silk-hero">
          {opened && heroPhotos.length > 0 && (
            <div className="silk-hero-photos">
              {heroPhotos.map((photo, index) => (
                <figure
                  className={`silk-polaroid${index === 0 ? " silk-polaroid--back" : " silk-polaroid--front"}`}
                  key={photo.id}
                >
                  <span className="silk-polaroid-photo">
                  <Image
                    src={photo.signedUrl}
                    alt={
                      language === "my"
                        ? photo.alt_my || names
                        : photo.alt_en || names
                    }
                    fill
                    sizes="240px"
                    unoptimized
                  />
                  </span>
                </figure>
              ))}
            </div>
          )}
          <h1 className={`silk-hero-names${names.length > 23 ? " silk-names--long" : ""}`}>
            <span className="silk-name-first">{firstName}</span>
            {secondName && <em aria-hidden="true">&</em>}
            {secondName && <span className="silk-name-second">{secondName}</span>}
          </h1>
          {invitation && <p className="silk-hero-invitation">{invitation}</p>}
          {coverDate && <p className="silk-hero-date">{coverDate}</p>}
          <SilkRibbon />
          <ThreadLines />
        </header>

        <section className="silk-section silk-section--start" id="ceremony">
          <p className="silk-section-eyebrow">{t.familyEyebrow}</p>
          <h2>{t.ceremony}</h2>
          {parents.length > 0 && (
            <div className="silk-parents">
              {parents.map((column, index) => (
                <div key={column.join("-")}>
                  {index > 0 && <i aria-hidden="true" />}
                  {column.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              ))}
            </div>
          )}
          {announcement && <p className="silk-announce">{announcement}</p>}
          <p className="silk-script-names">
            <span>{firstName}</span>
            {secondName && <i>&</i>}
            {secondName && <span>{secondName}</span>}
          </p>
          <div className="silk-event-blocks">
            {events.map((event) => {
              const title =
                language === "my" ? event.title_my || event.title_en : event.title_en;
              const venue =
                language === "my"
                  ? event.venue_name_my || event.venue_name_en
                  : event.venue_name_en;
              const description =
                language === "my"
                  ? event.description_my || event.description_en
                  : event.description_en;
              return (
                <article key={event.id}>
                  <h3>{title}</h3>
                  {venue && <p>{venue}</p>}
                  {description && <p>{description}</p>}
                  <DateStack
                    value={event.starts_at}
                    endsAt={event.ends_at}
                    timeZone={wedding.timezone}
                    language={language}
                    atLabel={t.at}
                  />
                </article>
              );
            })}
          </div>
          <Anemone className="silk-flower silk-flower--left" />
        </section>

        {storyBody && (
          <section className="silk-section silk-story" id="story">
            <p className="silk-section-eyebrow">{t.storyEyebrow}</p>
            <h2>{localizedText(storyContent, "title") || t.storyTitle}</h2>
            {heroPhotos[0] && (
              <figure className="silk-story-photo">
                <Image
                  src={heroPhotos[0].signedUrl}
                  alt={
                    language === "my"
                      ? heroPhotos[0].alt_my || names
                      : heroPhotos[0].alt_en || names
                  }
                  fill
                  sizes="(max-width: 600px) 84vw, 600px"
                  unoptimized
                />
              </figure>
            )}
            <p className="silk-story-copy">{storyBody}</p>
            <p className="silk-script-names">
              <span>{firstName}</span>
              {secondName && <i>&</i>}
              {secondName && <span>{secondName}</span>}
            </p>
          </section>
        )}

        {photos.length > 0 && (
          <section className="silk-section silk-section--end silk-gallery-section" id="gallery">
            <div className="silk-gallery-heading">
              <p className="silk-gallery-eyebrow">{t.galleryEyebrow}</p>
              <h2>{t.gallery}</h2>
              <span className="silk-gallery-heading-mark" aria-hidden="true">✳</span>
            </div>
            <div className="silk-gallery-deck">
              <span className="silk-gallery-orbit silk-gallery-orbit--one" aria-hidden="true" />
              <span className="silk-gallery-orbit silk-gallery-orbit--two" aria-hidden="true" />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="silk-gallery-arrow silk-gallery-arrow--previous"
                    aria-label={t.previousPhoto}
                    onClick={() => goToGalleryPhoto(galleryIndex - 1)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                  </button>
                  <button
                    type="button"
                    className="silk-gallery-arrow silk-gallery-arrow--next"
                    aria-label={t.nextPhoto}
                    onClick={() => goToGalleryPhoto(galleryIndex + 1)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                  </button>
                </>
              )}
              <div
                className="silk-gallery"
                ref={galleryRef}
                onScroll={onGalleryScroll}
                role="group"
                aria-label={t.gallery}
              >
                {photos.map((photo, index) => {
                  const alt =
                    language === "my"
                      ? photo.alt_my || photo.alt_en || names
                      : photo.alt_en || names;
                  return (
                    <button
                      type="button"
                      key={photo.id}
                      className={`silk-gallery-card${index === galleryIndex ? " is-active" : ""}`}
                      aria-label={`${t.openPhoto}: ${alt}`}
                      aria-pressed={index === galleryIndex}
                      onClick={(event) => {
                        lightboxReturnFocus.current = event.currentTarget;
                        setLightboxIndex(index);
                      }}
                    >
                      <Image
                        src={photo.signedUrl}
                        alt={alt}
                        fill
                        sizes="(max-width: 700px) 72vw, 440px"
                        unoptimized
                      />
                      <span className="silk-gallery-card-shade" aria-hidden="true" />
                      <span className="silk-gallery-card-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                        <i />
                        {String(photos.length).padStart(2, "0")}
                      </span>
                      <span className="silk-gallery-card-corner" aria-hidden="true">✦</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="silk-gallery-footer">
              <div className="silk-gallery-pagination" role="group" aria-label={t.gallery}>
                {photos.map((photo, index) => (
                  <button
                    type="button"
                    key={photo.id}
                    className={index === galleryIndex ? "is-active" : ""}
                    aria-label={`${t.galleryPosition} ${index + 1} of ${photos.length}`}
                    aria-current={index === galleryIndex ? "true" : undefined}
                    onClick={() => goToGalleryPhoto(index)}
                  />
                ))}
              </div>
              <p className="silk-gallery-count">
                <strong>{String(galleryIndex + 1).padStart(2, "0")}</strong>
                <i />
                {String(photos.length).padStart(2, "0")}
              </p>
            </div>
            <SilkRibbon flip />
          </section>
        )}

        {(wedding.wedding_date || events.length > 0) && (
          <section className="silk-section silk-section--end" id="reception">
            <h2>{t.reception}</h2>
            {receptionEvent && (
              <>
                <h3 className="silk-subhead">{t.receptionAt}</h3>
                <DateStack
                  value={receptionEvent.starts_at}
                  endsAt={receptionEvent.ends_at}
                  timeZone={wedding.timezone}
                  language={language}
                  atLabel=""
                />
              </>
            )}
            {wedding.wedding_date && (
              <div className="silk-countdown">
                <h2>{t.countdown}</h2>
                {remainingSeconds === null ? null : remainingSeconds > 0 ? (
                  <p>{countdownLine}</p>
                ) : (
                  <p>{t.started}</p>
                )}
              </div>
            )}
            {events.length > 0 && (
              <div className="silk-time-pair">
                {events.slice(0, 2).map((event) => {
                  const title =
                    language === "my"
                      ? event.title_my || event.title_en
                      : event.title_en;
                  return (
                    <div key={event.id}>
                      <span>{title}</span>
                      <strong>{clockLabel(event.starts_at, wedding.timezone)}</strong>
                    </div>
                  );
                })}
              </div>
            )}
            {dateParts && (
              <div className="silk-calendar" aria-label={calendarMonth}>
                <p>{calendarMonth}</p>
                <div className="silk-calendar-grid" aria-hidden="true">
                  {weekDays.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <div className="silk-calendar-grid">
                  {Array.from({ length: calendarLeadingDays }, (_, index) => (
                    <span key={`blank-${index}`} />
                  ))}
                  {calendarDays.map((day) => (
                    <span
                      key={day}
                      className={day === dateParts.day ? "is-wedding" : undefined}
                      aria-current={day === dateParts.day ? "date" : undefined}
                    >
                      {day === dateParts.day ? (
                        <b>{day}</b>
                      ) : (
                        day
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {calendarUrl && (
              <a className="silk-calendar-link" href={calendarUrl} target="_blank" rel="noreferrer">
                {t.calendar}
              </a>
            )}
            <button
              ref={rsvpTriggerRef}
              className="silk-confirm"
              type="button"
              aria-haspopup="dialog"
              onClick={() => setRsvpOpen(true)}
            >
              {t.confirm}
            </button>
            <p className="silk-note">
              {t.confirmNote}
            </p>
          </section>
        )}

        {receptionEvent && (
          <section className="silk-section silk-section--start" id="venue">
            <h2>{t.venue}</h2>
            <p className="silk-venue-name">{venueName || t.venuePending}</p>
            {venueAddress && <p>{venueAddress}</p>}
            {directionsUrl && (
              <a href={directionsUrl} target="_blank" rel="noreferrer">
                {t.directions}
              </a>
            )}
            {mapQuery && (
              <iframe
                title={t.mapTitle}
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </section>
        )}

        {dressCode && (
          <section className="silk-section silk-section--end" id="dress">
            <h2>{t.dress}</h2>
            <div className="silk-dress-icons" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <circle cx="24" cy="34" r="12" />
                <circle cx="40" cy="34" r="12" />
                <path d="M30 22c2-8 10-8 12 0" />
              </svg>
              <svg viewBox="0 0 64 64">
                <path d="M22 14h20l-2 14 8 24H16l8-24-2-14z" />
                <path d="M26 14h12M24 40h16" />
              </svg>
              <svg viewBox="0 0 64 64">
                <path d="M32 8c6 8 6 14 0 18-6-4-6-10 0-18z" />
                <rect x="28" y="26" width="8" height="26" rx="2" />
              </svg>
            </div>
            <p className="silk-dress-copy">{dressCode}</p>
            <div className="silk-dress-palette" aria-label={t.palette}>
              <span className="silk-swatch silk-swatch--wine" title={t.wine} />
              <span
                className="silk-swatch silk-swatch--champagne"
                title={t.champagne}
              />
              <span className="silk-swatch silk-swatch--ivory" title={t.ivory} />
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section className="silk-section silk-section--start" id="schedule">
            <h2>{t.schedule}</h2>
            <ol className="silk-schedule">
              {events.map((event) => {
                const title =
                  language === "my"
                    ? event.title_my || event.title_en
                    : event.title_en;
                return (
                  <li key={event.id}>
                    <time dateTime={event.starts_at}>
                      {clockLabel(event.starts_at, wedding.timezone)}
                      {event.ends_at && ` – ${clockLabel(event.ends_at, wedding.timezone)}`}
                    </time>
                    <span>
                      <strong>{title}</strong>
                      {(language === "my"
                        ? event.description_my || event.description_en
                        : event.description_en) && (
                        <small>
                          {language === "my"
                            ? event.description_my || event.description_en
                            : event.description_en}
                        </small>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
            <ThreadLines />
          </section>
        )}

        <section className="silk-section silk-section--end" id="guestbook">
          <h2>{t.guestbook}</h2>
          <p className="silk-send">{t.send}</p>
          <p className="silk-note">{t.sendNote}</p>
          {messages.length === 0 ? (
            <p className="silk-empty">{t.emptyGuestbook}</p>
          ) : (
            <div className="silk-wishes">
              {messages.map((message) => (
                <article key={message.id}>
                  <strong>{message.guest_name}</strong>
                  <time dateTime={message.created_at}>
                    {new Intl.DateTimeFormat(
                      language === "my" ? "my-MM" : "en-US",
                      { dateStyle: "medium", timeStyle: "short" },
                    ).format(new Date(message.created_at))}
                  </time>
                  <p>{message.message}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="silk-section silk-gift" id="gift">
          <h2>{t.gift}</h2>
          <button
            type="button"
            className={`silk-gift-box${giftOpen ? " is-open" : ""}`}
            aria-haspopup="dialog"
            aria-expanded={giftOpen}
            ref={giftTriggerRef}
            onClick={() => {
              setGiftOpen(true);
              setCopyState("idle");
            }}
          >
            <span className="silk-gift-art" aria-hidden="true">
              <svg viewBox="0 0 220 172" focusable="false">
                <ellipse className="silk-gift-shadow" cx="110" cy="151" rx="73" ry="10" />
                <path className="silk-gift-box-face" d="M42 73h136v70a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8V73Z" />
                <path className="silk-gift-box-ribbon" d="M99 73h22v78H99z" />
                <path className="silk-gift-lid" d="M31 61a7 7 0 0 1 7-7h144a7 7 0 0 1 7 7v24H31V61Z" />
                <path className="silk-gift-lid-ribbon" d="M99 54h22v31H99z" />
                <path className="silk-gift-bow" d="M109 57c-16-4-31-19-24-28 8-10 23 4 25 20 2-18 18-31 26-21 8 10-8 26-27 29Z" />
                <path className="silk-gift-bow-knot" d="M99 54c0-7 5-11 11-11s11 4 11 11-5 11-11 11-11-4-11-11Z" />
                <path className="silk-gift-heart" d="M110 116c-10-6-11-14-6-18 4-3 8-1 10 3 3-4 8-5 11-1 4 6-2 13-15 16Z" />
                <path className="silk-gift-sparkle" d="M29 44v18m-9-9h18M190 34v17m-8-8h16" />
              </svg>
            </span>
            <strong>{t.tap}</strong>
          </button>
          <SilkRibbon />
        </section>

        <footer className="silk-footer">
          <p>
            <span>{firstName}</span>
            {secondName && <i>&</i>}
            {secondName && <span>{secondName}</span>}
          </p>
          {coverDate && <time dateTime={wedding.wedding_date ?? undefined}>{coverDate}</time>}
          <span className="silk-footer-message">{t.footerMessage}</span>
        </footer>
      </main>
      )}

      {giftOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="silk-gift-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) setGiftOpen(false);
            }}
          >
            <div
              ref={giftDialogRef}
              className="silk-gift-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="silk-gift-dialog-title"
              aria-describedby="silk-gift-dialog-copy"
              tabIndex={-1}
            >
              <button
                ref={giftCloseRef}
                className="silk-gift-dialog-close"
                type="button"
                aria-label={t.giftClose}
                onClick={() => setGiftOpen(false)}
              >
                ×
              </button>
              <HeartMark className="silk-gift-dialog-icon" />
              <h3 id="silk-gift-dialog-title">{t.gift}</h3>
              <p id="silk-gift-dialog-copy">
                {giftInformation || t.giftEmpty}
              </p>
              <div className="silk-gift-qr" aria-live="polite">
                <strong>{t.giftQrTitle}</strong>
                {giftQrCodeUrl ? (
                  <Image
                    src={giftQrCodeUrl}
                    alt={t.giftQrAlt}
                    width={240}
                    height={240}
                    unoptimized
                  />
                ) : (
                  <p className="silk-gift-qr-pending">{t.giftQrPending}</p>
                )}
              </div>
              {giftInformation && (
                <button
                  className="silk-gift-dialog-copy"
                  type="button"
                  onClick={copyGift}
                >
                  {copyState === "copied"
                    ? t.copied
                    : copyState === "failed"
                      ? t.copyFailed
                      : t.copyGift}
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}

      {rsvpOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="silk-rsvp-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) setRsvpOpen(false);
            }}
          >
            <div
              ref={rsvpDialogRef}
              className="silk-rsvp-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="silk-rsvp-title"
              tabIndex={-1}
            >
              <button
                ref={rsvpCloseRef}
                className="silk-rsvp-close"
                type="button"
                aria-label={t.rsvpClose}
                onClick={() => setRsvpOpen(false)}
              >
                ×
              </button>
              <HeartMark className="silk-gift-dialog-icon" />
              <h3 id="silk-rsvp-title">{t.rsvpTitle}</h3>
              {rsvpState.status === "success" ? (
                <p className="silk-rsvp-success" role="status">
                  {t.rsvpSuccess}
                </p>
              ) : (
                <form className="silk-rsvp-form" action={rsvpFormAction}>
                  <input type="hidden" name="slug" value={wedding.slug} />
                  {rsvpState.status === "error" && (
                    <p className="silk-rsvp-error" role="alert">
                      {rsvpState.code === "rate_limited"
                        ? t.rsvpRateLimited
                        : rsvpState.code === "invitation_unavailable" ||
                            rsvpState.code === "supabase_unavailable"
                          ? t.rsvpUnavailable
                          : t.rsvpError}
                    </p>
                  )}
                  <fieldset>
                    <legend>{t.rsvpQuestion}</legend>
                    <label>
                      <input
                        type="radio"
                        name="attendance"
                        value="yes"
                        checked={rsvpAttendance === "yes"}
                        onChange={() => setRsvpAttendance("yes")}
                      />
                      <span>{t.rsvpYes}</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="attendance"
                        value="no"
                        checked={rsvpAttendance === "no"}
                        onChange={() => setRsvpAttendance("no")}
                      />
                      <span>{t.rsvpNo}</span>
                    </label>
                  </fieldset>
                  <label className="silk-rsvp-field">
                    {t.rsvpName}
                    <input
                      name="guest_name"
                      type="text"
                      autoComplete="name"
                      maxLength={120}
                      required
                    />
                  </label>
                  {rsvpAttendance === "yes" ? (
                    <label className="silk-rsvp-field">
                      {t.rsvpCount}
                      <input
                        name="attendee_count"
                        type="number"
                        min={1}
                        max={20}
                        value={rsvpAttendeeCount}
                        onChange={(event) =>
                          setRsvpAttendeeCount(Number(event.target.value))
                        }
                        required
                      />
                    </label>
                  ) : (
                    <input type="hidden" name="attendee_count" value="0" />
                  )}
                  <button
                    className="silk-confirm silk-rsvp-submit"
                    type="submit"
                    disabled={rsvpPending}
                  >
                    {rsvpPending ? t.rsvpPending : t.rsvpSubmit}
                  </button>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}

      {availableTracks.length > 0 && (
        <audio
          ref={audioRef}
          src={availableTracks[0].signedUrl}
          loop
          preload="none"
          onError={() => {
            setPlaying(false);
            setMusicError(t.musicError);
          }}
        />
      )}

      {opened && (
        <div
          className="silk-floating-controls"
          role="group"
          aria-label={t.controls}
        >
          <>
              <button
                type="button"
                className={`silk-control silk-music${playing ? " is-playing" : ""}`}
                aria-label={playing ? t.pause : t.music}
                aria-pressed={playing}
                title={playing ? t.pause : t.music}
                onClick={toggleMusic}
              >
                <span className="silk-equalizer" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </button>
              <label className="silk-volume">
                <span className="sr-only">{t.volume}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  aria-label={t.volume}
                  onChange={(event) => {
                    const nextVolume = Number(event.target.value);
                    setVolume(nextVolume);
                    if (audioRef.current) audioRef.current.volume = nextVolume;
                    if (synthGainRef.current && synthContextRef.current) {
                      synthGainRef.current.gain.setTargetAtTime(
                        nextVolume * 0.22,
                        synthContextRef.current.currentTime,
                        0.08,
                      );
                    }
                  }}
                />
              </label>
          </>
          <button
            type="button"
            className="silk-control silk-auto-scroll-toggle"
            aria-label={
              autoScrolling
                ? t.pauseScroll
                : autoScrollInitiatedRef.current
                  ? t.resumeScroll
                  : t.autoScroll
            }
            aria-pressed={autoScrolling}
            title={autoScrolling ? t.pauseScroll : t.resumeScroll}
            onClick={toggleAutoScroll}
          >
            {autoScrolling ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5h3v14H8zM15 5h3v14h-3z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m8 5 11 7-11 7z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="silk-control silk-scroll-top"
            aria-label={t.backToTop}
            title={t.backToTop}
            onClick={() => {
              resumeAutoScrollAfterVisibilityRef.current = false;
              stopAutoScroll();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 14 7-7 7 7M12 7v12" />
            </svg>
          </button>
          {musicError && (
            <p className="silk-music-status" role="status">
              {musicError}
            </p>
          )}
        </div>
      )}

      <span className="silk-custom-cursor silk-custom-cursor--dot" ref={cursorDotRef} aria-hidden="true" />
      <span className="silk-custom-cursor silk-custom-cursor--follower" ref={cursorFollowerRef} aria-hidden="true" />

      {activeImage && lightboxIndex !== null && (
        <div
          ref={lightboxDialogRef}
          className="silk-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.openPhoto}
          tabIndex={-1}
          onPointerDown={(event) => {
            lightboxSwipeStartXRef.current =
              event.pointerType === "touch" ? event.clientX : null;
          }}
          onPointerUp={(event) => {
            const startX = lightboxSwipeStartXRef.current;
            lightboxSwipeStartXRef.current = null;
            if (startX === null || Math.abs(event.clientX - startX) < 48) return;
            setLightboxIndex((index) =>
              index === null
                ? index
                : event.clientX < startX
                  ? (index + 1) % photos.length
                  : (index - 1 + photos.length) % photos.length,
            );
          }}
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            className="silk-lightbox-close"
            onClick={() => setLightboxIndex(null)}
          >
            {t.closePhoto}
          </button>
          <button
            type="button"
            onClick={() =>
              setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
            }
          >
            {t.previousPhoto}
          </button>
          <figure>
            <Image
              src={activeImage.signedUrl}
              alt={
                language === "my"
                  ? activeImage.alt_my || names
                  : activeImage.alt_en || names
              }
              fill
              sizes="90vw"
              unoptimized
            />
          </figure>
          <button
            type="button"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
          >
            {t.nextPhoto}
          </button>
        </div>
      )}
    </div>
  );
}
