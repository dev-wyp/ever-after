"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Language = "en" | "my";

const copy = {
  en: {
    invitation: "A little invitation",
    opening: "Please join us",
    open: "Open your invitation",
    skip: "Skip introduction",
    names: "May & Oliver",
    date: "October 16, 2027 · Tuscany, Italy",
    navStory: "Our story",
    navDetails: "The day",
    navGallery: "Moments",
    heroEyebrow: "A celebration of love",
    heroTitle: "The beginning\nof always.",
    heroText:
      "Two lives, one beautiful story. We would be so happy to have you with us as we begin our next chapter.",
    discover: "Discover our story",
    scroll: "Scroll to explore",
    storyEyebrow: "Written in the stars",
    storyTitle: "It was always you.",
    storyText:
      "Somehow, in a world of almosts, we found our way to one another. From slow Sunday mornings to faraway places, every little moment led us here.",
    firstMet: "The first hello",
    firstMetDate: "Florence · Spring 2019",
    firstMetText: "One borrowed umbrella, two coffees, and a conversation that outlasted the rain.",
    together: "Our kind of forever",
    togetherDate: "Every day since",
    togetherText: "A thousand small adventures later, home is still wherever we are together.",
    firstHandwriting: "the start of us",
    secondHandwriting: "and still my favourite",
    celebrationEyebrow: "Save the date",
    celebrationTitle: "A day made\nfor remembering.",
    ceremony: "The ceremony",
    ceremonyTime: "4:00 in the afternoon",
    dinner: "Dinner & dancing",
    dinnerTime: "6:30 in the evening",
    pmAbbrev: "PM",
    place: "Villa Edera",
    address: "Via delle Rose 18 · Siena, Italy",
    directions: "Find your way",
    countdown: "Until our forever begins",
    days: "days",
    hours: "hours",
    minutes: "minutes",
    seconds: "seconds",
    galleryEyebrow: "Little things, big feelings",
    galleryTitle: "A few of our favourites.",
    rsvpEyebrow: "It wouldn't be the same without you",
    rsvpTitle: "Will you join us?",
    rsvpText: "We cannot wait to celebrate together. Kindly let us know by September 1st.",
    rsvpButton: "RSVP",
    rsvpUnavailable: "Online replies are not connected in this preview.",
    galleryNote: "a life in little moments",
    footer: "Made with love, for the people we love.",
    day: "Saturday",
    month: "October",
    year: "2027",
    dayNumber: "16",
    footerDate: "16 · 10 · 27",
    coverLabel: "Wedding invitation",
    language: "Choose language",
    navLabel: "Main navigation",
    pageTitle: "May & Oliver | A day to remember",
    home: "May and Oliver, home",
    heroImage: "An intimate wedding in a sunlit garden",
    firstPhoto: "A couple wandering through a quiet Italian garden",
    secondPhoto: "A warm evening together beneath the trees",
    venueImage: "Villa Edera nestled among the Tuscan hills",
    bouquetImage: "A romantic bouquet of garden roses",
    danceImage: "A couple dancing at sunset",
    tableImage: "A candlelit wedding table",
    flowersImage: "A delicate white floral arrangement",
  },
  my: {
    invitation: "မင်္ဂလာဖိတ်စာလေး",
    opening: "ကြွရောက်ချီးမြှင့်ပါရန်",
    open: "ဖိတ်စာကို ဖွင့်ကြည့်ရန်",
    skip: "မိတ်ဆက်မှုကို ကျော်ရန်",
    names: "မေ နှင့် အိုလီဗာ",
    date: "၂၀၂၇ ခုနှစ်၊ အောက်တိုဘာ ၁၆ ရက် · အီတလီနိုင်ငံ",
    navStory: "တို့ရဲ့အချစ်ဇာတ်လမ်း",
    navDetails: "မင်္ဂလာနေ့",
    navGallery: "အမှတ်တရများ",
    heroEyebrow: "ချစ်ခြင်းမေတ္တာကို ဂုဏ်ပြုခြင်း",
    heroTitle: "အမြဲတမ်းအတွက်\nအစပြုရာ။",
    heroText:
      "ဘဝနှစ်ခု၊ လှပသောဇာတ်လမ်းတစ်ပုဒ်။ ကျွန်ုပ်တို့၏ ဘဝခရီးသစ်ကို စတင်ချိန်တွင် အတူရှိပေးပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။",
    discover: "တို့ရဲ့ဇာတ်လမ်းကို ဖတ်ရန်",
    scroll: "ဆက်လက်ကြည့်ရှုရန်",
    storyEyebrow: "ကြယ်တာရာများရဲ့ ရေးသားမှု",
    storyTitle: "အမြဲတမ်း မင်းပါပဲ။",
    storyText:
      "ဖြစ်လာနိုင်ခြေတွေ အများကြီးရှိတဲ့ ကမ္ဘာကြီးမှာ တစ်ယောက်နဲ့တစ်ယောက် ဆုံတွေ့ခဲ့ကြတယ်။ တနင်္ဂနွေနေ့ မနက်ခင်းများမှ အဝေးမြေများအထိ အခိုက်အတန့်တိုင်းက ဒီနေ့ဆီကို ပို့ဆောင်ပေးခဲ့ပါတယ်။",
    firstMet: "ပထမဆုံး နှုတ်ဆက်ခြင်း",
    firstMetDate: "ဖလောရင့်မြို့ · ၂၀၁၉ နွေဦး",
    firstMetText:
      "ထီးတစ်ချောင်း မျှဝေခဲ့ကြပြီး ကော်ဖီနှစ်ခွက် သောက်ရင်း မိုးတိတ်ပြီးသည့်တိုင် စကားတွေ ပြောခဲ့ကြပါတယ်။",
    together: "တို့ရဲ့ ထာဝရအချစ်",
    togetherDate: "ထိုနေ့မှစ၍ နေ့ရက်တိုင်း",
    togetherText:
      "စွန့်စားခန်းပေါင်းများစွာ ဖြတ်သန်းခဲ့ပြီးနောက် အတူရှိနေတဲ့ နေရာတိုင်းဟာ အိမ်ပါပဲ။",
    firstHandwriting: "တို့ရဲ့ အစပြုရာ",
    secondHandwriting: "အခုထိ အနှစ်သက်ဆုံး",
    celebrationEyebrow: "နေ့ရက်ကို မှတ်ထားပေးပါ",
    celebrationTitle: "အမှတ်တရဖြစ်မယ့်\nနေ့ရက်လေး။",
    ceremony: "မင်္ဂလာအခမ်းအနား",
    ceremonyTime: "ညနေ ၄ နာရီ",
    dinner: "ညစာနှင့် ကခုန်ပျော်ရွှင်မှု",
    dinnerTime: "ညနေ ၆ နာရီခွဲ",
    pmAbbrev: "ညနေ",
    place: "Villa Edera",
    address: "Via delle Rose 18 · Siena၊ အီတလီ",
    directions: "လမ်းညွှန်ကြည့်ရန်",
    countdown: "တို့နှစ်ဦးရဲ့ ထာဝရအစပြုရန်",
    days: "ရက်",
    hours: "နာရီ",
    minutes: "မိနစ်",
    seconds: "စက္ကန့်",
    galleryEyebrow: "အမှတ်တရများနှင့် ခံစားချက်များ",
    galleryTitle: "တို့နှစ်ဦး နှစ်သက်တဲ့ အခိုက်အတန့်များ။",
    rsvpEyebrow: "သင်မပါရင် ပြည့်စုံမှာ မဟုတ်ပါဘူး",
    rsvpTitle: "အတူတူရှိပေးမှာလား။",
    rsvpText:
      "အတူတူ ပျော်ရွှင်စွာ ဆင်နွှဲဖို့ မျှော်လင့်နေပါတယ်။ စက်တင်ဘာ ၁ ရက်နေ့မတိုင်မီ အကြောင်းပြန်ပေးပါရန်။",
    rsvpButton: "တက်ရောက်မှု အသိပေးရန်",
    rsvpUnavailable: "ဤနမူနာစာမျက်နှာတွင် အွန်လိုင်းမှ တက်ရောက်မှုအသိပေးခြင်း မဖွင့်ရသေးပါ။",
    galleryNote: "အခိုက်အတန့်လေးများဖြင့် ဖွဲ့စည်းထားသော ဘဝ",
    footer: "ချစ်ခင်ရသူများအတွက် မေတ္တာဖြင့် ဖန်တီးထားသည်။",
    day: "စနေနေ့",
    month: "အောက်တိုဘာ",
    year: "၂၀၂၇",
    dayNumber: "၁၆",
    footerDate: "၁၆ · ၁၀ · ၂၀၂၇",
    coverLabel: "မင်္ဂလာဖိတ်စာ",
    language: "ဘာသာစကားရွေးရန်",
    navLabel: "ပင်မလမ်းညွှန်",
    pageTitle: "မေ နှင့် အိုလီဗာ | အမှတ်တရမင်္ဂလာနေ့",
    home: "မေ နှင့် အိုလီဗာ၊ ပင်မစာမျက်နှာ",
    heroImage: "နေရောင်အောက်ရှိ ဥယျာဉ်ထဲက မင်္ဂလာပွဲ",
    firstPhoto: "အီတလီဥယျာဉ်လမ်းလေးအတွင်း အတူလမ်းလျှောက်နေသော စုံတွဲ",
    secondPhoto: "သစ်ပင်များအောက်တွင် အတူရှိနေသော ညနေခင်း",
    venueImage: "တပ်စ်ကနီတောင်ကုန်းများကြားက Villa Edera",
    bouquetImage: "ဥယျာဉ်နှင်းဆီပန်းစည်းလေး",
    danceImage: "နေဝင်ချိန်တွင် အတူကခုန်နေသော စုံတွဲ",
    tableImage: "ဖယောင်းတိုင်များ ထွန်းညှိထားသော မင်္ဂလာညစာစားပွဲ",
    flowersImage: "နူးညံ့လှပသော အဖြူရောင်ပန်းအလှဆင်မှု",
  },
} satisfies Record<Language, Record<string, string>>;

const weddingDate = new Date("2027-10-16T16:00:00+02:00").getTime();
const photos = {
  cover: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85",
  firstStory: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=85",
  secondStory: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=85",
  venue: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=86",
  bouquet: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=84",
  dance: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=84",
  table: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=84",
  flowers: "https://images.unsplash.com/photo-1520857014576-2c4f4c972b57?auto=format&fit=crop&w=1800&q=86",
};

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  if (now === null) return { days: "—", hours: "—", minutes: "—", seconds: "—" };
  const remaining = Math.max(0, weddingDate - now);
  return {
    days: String(Math.floor(remaining / 86_400_000)).padStart(2, "0"),
    hours: String(Math.floor((remaining / 3_600_000) % 24)).padStart(2, "0"),
    minutes: String(Math.floor((remaining / 60_000) % 60)).padStart(2, "0"),
    seconds: String(Math.floor((remaining / 1000) % 60)).padStart(2, "0"),
  };
}

export default function InviteExperience() {
  const [language, setLanguage] = useState<Language>("en");
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [coverDismissed, setCoverDismissed] = useState(false);
  const countdown = useCountdown();
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.pageTitle;
  }, [language, t.pageTitle]);

  useEffect(() => {
    if (!invitationOpened) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeoutId = window.setTimeout(
      () => setCoverDismissed(true),
      reducedMotion ? 0 : 1050,
    );
    return () => window.clearTimeout(timeoutId);
  }, [invitationOpened]);

  const openInvitation = () => setInvitationOpened(true);
  const skipIntroduction = () => setCoverDismissed(true);

  return (
    <>
      {!coverDismissed && (
        <div
          className={`invitation-cover${invitationOpened ? " invitation-cover--opening" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={t.coverLabel}
        >
          <div className="cover-image" aria-hidden="true">
            <EditorialImage
              src={photos.cover}
              alt=""
              sizes="100vw"
              priority
            />
          </div>
          <div className="cover-frame">
            <p className="eyebrow">{t.invitation}</p>
            <div className="envelope" aria-hidden="true">
              <span className="envelope-flap" />
              <span className="envelope-seal">M <i>&</i> O</span>
            </div>
            <p className="cover-invite">{t.opening}</p>
            <p className="cover-names">{t.names}</p>
            <p className="cover-date">{t.date}</p>
            <button
              className="text-button cover-button"
              type="button"
              onClick={openInvitation}
              disabled={invitationOpened}
            >
              <span>{invitationOpened ? t.opening : t.open}</span>
              <span aria-hidden="true">↗</span>
            </button>
            <button className="cover-skip" type="button" onClick={skipIntroduction}>
              {t.skip}
            </button>
            <LanguageSwitch language={language} setLanguage={setLanguage} label={t.language} />
          </div>
        </div>
      )}

      <main className="site-shell" aria-hidden={!coverDismissed} inert={!coverDismissed}>
        <header className="site-header">
          <a className="wordmark" href="#home" aria-label={t.home}>
            M<span>&</span>O
          </a>
          <nav className="main-nav" aria-label={t.navLabel}>
            <a href="#story">{t.navStory}</a>
            <a href="#the-day">{t.navDetails}</a>
            <a href="#moments">{t.navGallery}</a>
          </nav>
          <div className="header-side">
            <LanguageSwitch language={language} setLanguage={setLanguage} label={t.language} />
            <a className="header-rsvp" href="#rsvp">{t.rsvpButton}</a>
          </div>
        </header>

        <section className="hero" id="home">
          <EditorialImage
            className="hero-photo"
            src={photos.cover}
            alt={t.heroImage}
            sizes="100vw"
            priority
          />
          <div className="hero-wash" />
          <div className="hero-copy">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-intro">{t.heroText}</p>
            <a className="text-button hero-link" href="#story">
              <span>{t.discover}</span><span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-names">{t.names}</div>
          <div className="hero-date"><span>{t.day}</span><i />{t.month} {t.dayNumber} <i />{t.year}</div>
          <a className="scroll-cue" href="#story"><span />{t.scroll}</a>
          <span className="hero-index">01 — 03</span>
        </section>

        <section className="story section-pad" id="story">
          <div className="section-heading">
            <p className="eyebrow">{t.storyEyebrow}</p>
            <h2>{t.storyTitle}</h2>
            <p className="section-intro">{t.storyText}</p>
          </div>
          <div className="story-grid">
            <figure className="story-photo story-photo--one">
              <div><EditorialImage src={photos.firstStory} alt={t.firstPhoto} sizes="(max-width: 650px) 45vw, 40vw" /></div>
              <figcaption>{t.firstMetDate}</figcaption>
            </figure>
            <div className="story-note">
              <span className="story-number">I.</span>
              <p className="eyebrow">{t.firstMet}</p>
              <p>{t.firstMetText}</p>
              <span className="handwritten">{t.firstHandwriting}</span>
            </div>
            <div className="story-note story-note--second">
              <span className="story-number">II.</span>
              <p className="eyebrow">{t.together}</p>
              <p>{t.togetherText}</p>
              <span className="handwritten">{t.secondHandwriting}</span>
            </div>
            <figure className="story-photo story-photo--two">
              <div><EditorialImage src={photos.secondStory} alt={t.secondPhoto} sizes="(max-width: 650px) 45vw, 40vw" /></div>
              <figcaption>{t.togetherDate}</figcaption>
            </figure>
          </div>
        </section>

        <section className="day-section" id="the-day">
          <div className="day-image">
            <EditorialImage src={photos.venue} alt={t.venueImage} sizes="(max-width: 650px) 100vw, 55vw" />
          </div>
          <div className="day-panel">
            <p className="eyebrow">{t.celebrationEyebrow}</p>
            <h2>{t.celebrationTitle}</h2>
            <div className="date-lockup">
              <span>{t.day}</span>
              <strong>{t.dayNumber}</strong>
              <span>{t.month} <b>{t.year}</b></span>
            </div>
            <div className="event-list">
              <div className="event-item">
                <span className="event-time">04 <i>{t.pmAbbrev}</i></span>
                <div><h3>{t.ceremony}</h3><p>{t.ceremonyTime}</p></div>
              </div>
              <div className="event-item">
                <span className="event-time">06 <i>{t.pmAbbrev}</i></span>
                <div><h3>{t.dinner}</h3><p>{t.dinnerTime}</p></div>
              </div>
            </div>
            <div className="venue">
              <p className="eyebrow">{t.place}</p>
              <p>{t.address}</p>
              <a
                href="https://maps.google.com/?q=Villa+Edera+Siena+Italy"
                target="_blank"
                rel="noreferrer"
                className="text-button"
              >
                <span>{t.directions}</span><span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="countdown-band" aria-label={t.countdown}>
          <p className="eyebrow">{t.countdown}</p>
          <div className="countdown">
            <CountdownPart value={countdown.days} label={t.days} />
            <CountdownPart value={countdown.hours} label={t.hours} />
            <CountdownPart value={countdown.minutes} label={t.minutes} />
            <CountdownPart value={countdown.seconds} label={t.seconds} />
          </div>
        </section>

        <section className="moments section-pad" id="moments">
          <div className="moments-heading">
            <div><p className="eyebrow">{t.galleryEyebrow}</p><h2>{t.galleryTitle}</h2></div>
            <span className="handwritten">{t.galleryNote}</span>
          </div>
          <div className="gallery">
            <div className="gallery-photo gallery-photo--one">
              <EditorialImage src={photos.bouquet} alt={t.bouquetImage} sizes="(max-width: 650px) 48vw, 36vw" />
            </div>
            <div className="gallery-photo gallery-photo--two">
              <EditorialImage src={photos.dance} alt={t.danceImage} sizes="(max-width: 650px) 48vw, 34vw" />
            </div>
            <div className="gallery-photo gallery-photo--three">
              <EditorialImage src={photos.table} alt={t.tableImage} sizes="(max-width: 650px) 48vw, 30vw" />
            </div>
          </div>
        </section>

        <section className="rsvp-section" id="rsvp">
          <div className="rsvp-photo">
            <EditorialImage src={photos.flowers} alt="" sizes="100vw" />
          </div>
          <div className="rsvp-card">
            <p className="eyebrow">{t.rsvpEyebrow}</p>
            <h2>{t.rsvpTitle}</h2>
            <p>{t.rsvpText}</p>
            <p className="rsvp-status">{t.rsvpUnavailable}</p>
            <span className="rsvp-flourish" aria-hidden="true">M <i>&</i> O</span>
          </div>
        </section>

        <footer className="site-footer">
          <a className="wordmark" href="#home">M<span>&</span>O</a>
          <p>{t.footer}</p>
          <span>{t.footerDate}</span>
        </footer>
      </main>
    </>
  );
}

function LanguageSwitch({
  language,
  setLanguage,
  label,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
  label: string;
}) {
  return (
    <div className="language-switch" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={language === "en"}
      >
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        onClick={() => setLanguage("my")}
        aria-pressed={language === "my"}
      >
        MY
      </button>
    </div>
  );
}

function CountdownPart({ value, label }: { value: string; label: string }) {
  return (
    <div className="countdown-part">
      <span>{value}</span>
      <small>{label}</small>
    </div>
  );
}

function EditorialImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      className={className ?? "editorial-photo"}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={82}
      priority={priority}
    />
  );
}
