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
      "Upload gallery photos and up to six audio tracks. One track is picked at random when guests open the invitation.",
    back: "Wedding details",
    upload: "Add media",
    file: "Choose an image or video (10 MB maximum)",
    audioFile: "Choose an audio track (10 MB maximum)",
    altEn: "Description for English screen readers",
    altMy: "Description for Myanmar screen readers",
    audioTitleHelp:
      "Use the song title: You Are the Reason, A Thousand Years, Until I Found You, 10,000 Hours, Thinking Out Loud, or Perfect.",
    musicCount: "Random music tracks uploaded",
    musicLimit: "The invitation supports up to six music tracks.",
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
    music_check_failed: "The music track limit could not be checked.",
    music_limit: "You can upload up to six music tracks for this invitation.",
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
      "ဓာတ်ပုံများနှင့် သီချင်း ၆ ပုဒ်အထိ တင်ပါ။ ဧည့်သည်များ ဖိတ်စာဖွင့်ချိန်တွင် သီချင်းတစ်ပုဒ်ကို ကျပန်းဖွင့်ပေးပါမည်။",
    back: "မင်္ဂလာအသေးစိတ်",
    upload: "မီဒီယာ ထည့်ရန်",
    file: "ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ရွေးပါ (အများဆုံး ၁၀ MB)",
    audioFile: "သီချင်းဖိုင်တစ်ခု ရွေးပါ (အများဆုံး ၁၀ MB)",
    altEn: "အင်္ဂလိပ် အသံဖတ်ကိရိယာအတွက် ဖော်ပြချက်",
    altMy: "မြန်မာ အသံဖတ်ကိရိယာအတွက် ဖော်ပြချက်",
    audioTitleHelp:
      "သီချင်းအမည်ကို ထည့်ပါ။ ဖိတ်စာဖွင့်ချိန်တွင် တင်ထားသော သီချင်းများထဲမှ ကျပန်းဖွင့်ပေးပါမည်။",
    musicCount: "ကျပန်းဖွင့်မည့် သီချင်းများ တင်ပြီးပါပြီ",
    musicLimit: "ဖိတ်စာတစ်ခုလျှင် သီချင်း ၆ ပုဒ်အထိ ထည့်နိုင်ပါသည်။",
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
    music_check_failed: "သီချင်းအရေအတွက်ကို စစ်ဆေး၍မရပါ။",
    music_limit: "ဖိတ်စာတစ်ခုအတွက် သီချင်း ၆ ပုဒ်အထိသာ ထည့်နိုင်ပါသည်။",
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
  musicCount,
}: {
  weddingId: string;
  canEdit: boolean;
  musicCount: number;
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
          <p className="full-width" role="status">
            {t.musicCount}: {musicCount} / 6.
            {musicCount >= 6 ? ` ${t.musicLimit}` : ""}
          </p>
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
      <UploadForm
        weddingId={weddingId}
        canEdit={canEdit}
        musicCount={media.filter((item) => item.media_type === "audio").length}
      />
    </>
  );
}
