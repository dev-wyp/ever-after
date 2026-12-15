"use client";

import Image from "next/image";
import Button from "@mui/material/Button";
import Link from "next/link";
import { useActionState } from "react";
import {
  deleteWeddingMediaAction,
  setWeddingMediaCoverAction,
  uploadWeddingMediaAction,
} from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type Media = Pick<
  Database["public"]["Tables"]["wedding_media"]["Row"],
  | "id"
  | "media_type"
  | "mime_type"
  | "file_size_bytes"
  | "alt_en"
  | "alt_my"
  | "is_cover"
> & { signedUrl: string };

const initialState = { status: "idle" as const };

const copy = {
  en: {
    title: "Wedding gallery",
    intro:
      "Upload images, short videos, or a single optional music track for your invitation.",
    back: "Wedding details",
    upload: "Add media",
    file: "Choose an image or video (10 MB maximum)",
    audioFile: "Choose one audio track (10 MB maximum)",
    altEn: "Description for English screen readers",
    altMy: "Description for Myanmar screen readers",
    audioTitleHelp:
      "For music, use these description fields as the track title.",
    add: "Upload to gallery",
    uploading: "Uploading…",
    remove: "Remove",
    empty: "Your gallery is ready for its first memory.",
    viewOnly: "You have view-only access to this wedding.",
    validation: "Check the descriptions and try again.",
    file_required: "Choose a file to upload.",
    file_too_large: "Each file must be 10 MB or smaller.",
    file_type: "Use JPEG, PNG, WebP, AVIF, MP4, WebM, MP3, M4A, OGG, or WAV.",
    audio_title_required: "Add the track title in the English description.",
    music_check_failed: "The current music track could not be checked.",
    music_exists: "Remove the current music track before adding another.",
    wedding_unavailable: "This wedding is unavailable to your account.",
    upload_failed: "The file could not be uploaded.",
    metadata_failed: "The uploaded file could not be added to your gallery.",
    media_uploaded: "Your media has been added.",
    cover: "Cover image",
    makeCover: "Use as cover",
    coverUpdated: "The public invitation cover has been updated.",
  },
  my: {
    title: "မင်္ဂလာဓာတ်ပုံနှင့် ဗီဒီယိုများ",
    intro:
      "အများမြင်ဖိတ်စာအတွက် ဓာတ်ပုံ၊ ဗီဒီယိုတို သို့မဟုတ် သီချင်းတစ်ပုဒ် တင်ပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    upload: "မီဒီယာ ထည့်ရန်",
    file: "ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ရွေးပါ (အများဆုံး ၁၀ MB)",
    audioFile: "အသံဖိုင်တစ်ခု ရွေးပါ (အများဆုံး ၁၀ MB)",
    altEn: "အင်္ဂလိပ် အသံဖတ်ကိရိယာအတွက် ဖော်ပြချက်",
    altMy: "မြန်မာ အသံဖတ်ကိရိယာအတွက် ဖော်ပြချက်",
    audioTitleHelp:
      "သီချင်းအတွက် ဤဖော်ပြချက်အကွက်များတွင် သီချင်းအမည်ကို ထည့်ပါ။",
    add: "ပြခန်းသို့ တင်ရန်",
    uploading: "တင်နေပါသည်…",
    remove: "ဖယ်ရှားရန်",
    empty: "သင့်အမှတ်တရဓာတ်ပုံကို ထည့်သွင်းရန် အသင့်ဖြစ်ပါပြီ။",
    viewOnly: "ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။",
    validation: "ဖော်ပြချက်များကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    file_required: "တင်ရန် ဖိုင်တစ်ခု ရွေးပါ။",
    file_too_large: "ဖိုင်တစ်ခုလျှင် ၁၀ MB သို့မဟုတ် ထိုထက်နည်းရပါမည်။",
    file_type:
      "JPEG, PNG, WebP, AVIF, MP4, WebM, MP3, M4A, OGG သို့မဟုတ် WAV ကို အသုံးပြုပါ။",
    audio_title_required: "အင်္ဂလိပ်ဖော်ပြချက်တွင် သီချင်းအမည် ထည့်ပါ။",
    music_check_failed: "လက်ရှိသီချင်းကို စစ်ဆေး၍မရပါ။",
    music_exists: "သီချင်းအသစ်မထည့်မီ လက်ရှိသီချင်းကို ဖယ်ရှားပါ။",
    wedding_unavailable: "သင့်အကောင့်မှ ဤမင်္ဂလာကို အသုံးပြု၍မရပါ။",
    upload_failed: "ဖိုင်ကို တင်၍မရပါ။",
    metadata_failed: "ဖိုင်ကို ပြခန်းထဲသို့ ထည့်၍မရပါ။",
    media_uploaded: "မီဒီယာကို ထည့်သွင်းပြီးပါပြီ။",
    cover: "မျက်နှာဖုံးဓာတ်ပုံ",
    makeCover: "မျက်နှာဖုံးအဖြစ် သတ်မှတ်ရန်",
    coverUpdated: "အများမြင်ဖိတ်စာ၏ မျက်နှာဖုံးဓာတ်ပုံကို ပြောင်းလဲပြီးပါပြီ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function UploadForm({
  weddingId,
  canEdit,
}: {
  weddingId: string;
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messages: Record<string, string> = t;
  const [state, formAction, pending] = useActionState(
    uploadWeddingMediaAction,
    initialState,
  );
  return (
    <section className="dashboard-panel">
      <h2>{t.upload}</h2>
      {state.status === "success" && (
        <p className="form-message form-message--success" role="status">
          {t.media_uploaded}
        </p>
      )}
      {state.status === "error" && (
        <p className="form-message form-message--error" role="alert">
          {messages[state.code ?? "validation"] ?? t.validation}
        </p>
      )}
      <form className="editor-form" action={formAction}>
        <input type="hidden" name="wedding_id" value={weddingId} />
        <fieldset disabled={!canEdit || pending}>
          <legend>{t.upload}</legend>
          <label className="full-width">
            {t.file}
            <input
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm"
              required
            />
            <small>{t.audioFile}</small>
          </label>
          <label>
            {t.altEn}
            <input name="alt_en" maxLength={240} />
            <small>{t.audioTitleHelp}</small>
          </label>
          <label>
            {t.altMy}
            <input name="alt_my" maxLength={240} />
          </label>
        </fieldset>
        {canEdit && (
          <Button className="dashboard-button" type="submit" disabled={pending}>
            {pending ? t.uploading : t.add}
          </Button>
        )}
      </form>
    </section>
  );
}

export function WeddingMediaDashboard({
  weddingId,
  slug,
  media,
  coverUpdated,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  media: Media[];
  coverUpdated: boolean;
  canEdit: boolean;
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
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      {coverUpdated && (
        <p className="form-message form-message--success" role="status">
          {t.coverUpdated}
        </p>
      )}
      {media.length === 0 ? (
        <p className="empty-state" role="status">
          {t.empty}
        </p>
      ) : (
        <div className="media-grid">
          {media.map((item) => (
            <article className="media-card" key={item.id}>
              {item.media_type === "image" ? (
                <Image
                  src={item.signedUrl}
                  alt={language === "my" ? item.alt_my : item.alt_en}
                  width={720}
                  height={540}
                  unoptimized
                />
              ) : item.media_type === "audio" ? (
                <audio
                  src={item.signedUrl}
                  controls
                  preload="none"
                  aria-label={
                    language === "my" ? item.alt_my || item.alt_en : item.alt_en
                  }
                />
              ) : (
                <video
                  src={item.signedUrl}
                  controls
                  preload="none"
                  aria-label={
                    language === "my" ? item.alt_my || item.alt_en : item.alt_en
                  }
                />
              )}
              {item.media_type === "audio" && (
                <p>
                  {language === "my" ? item.alt_my || item.alt_en : item.alt_en}
                </p>
              )}
              <p>{(item.file_size_bytes / (1024 * 1024)).toFixed(1)} MB</p>
              {item.is_cover && (
                <span className="status-pill status-pill--published">
                  {t.cover}
                </span>
              )}
              {canEdit && (
                <div className="editor-actions">
                  {item.media_type === "image" && !item.is_cover && (
                    <form action={setWeddingMediaCoverAction}>
                      <input
                        type="hidden"
                        name="wedding_id"
                        value={weddingId}
                      />
                      <input type="hidden" name="media_id" value={item.id} />
                      <Button className="dashboard-link-button" type="submit">
                        {t.makeCover}
                      </Button>
                    </form>
                  )}
                  <form action={deleteWeddingMediaAction}>
                    <input type="hidden" name="wedding_id" value={weddingId} />
                    <input type="hidden" name="media_id" value={item.id} />
                    <Button className="dashboard-link-button" type="submit">
                      {t.remove}
                    </Button>
                  </form>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      <UploadForm weddingId={weddingId} canEdit={canEdit} />
    </>
  );
}
