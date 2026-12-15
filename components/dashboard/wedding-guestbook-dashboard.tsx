"use client";

import Button from "@mui/material/Button";
import Link from "next/link";
import { moderateGuestbookAction } from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "./dashboard-language";

type Message = Pick<
  Database["public"]["Tables"]["guestbook_messages"]["Row"],
  "id" | "guest_name" | "message" | "moderation_status" | "created_at"
>;

const copy = {
  en: {
    title: "Guestbook moderation",
    intro:
      "Review guest messages before they appear on the public wedding website.",
    back: "Wedding details",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    approve: "Approve",
    reject: "Reject",
    noMessages: "There are no guestbook messages yet.",
    viewOnly:
      "You have view-only access. Ask an owner or editor to moderate messages.",
  },
  my: {
    title: "ဧည့်သည်စာအုပ် စိစစ်ရန်",
    intro: "အများမြင်ဝက်ဘ်ဆိုက်တွင် မပြသမီ ဧည့်သည်စာတိုများကို စစ်ဆေးပါ။",
    back: "မင်္ဂလာအသေးစိတ်",
    pending: "စောင့်ဆိုင်းနေသည်",
    approved: "အတည်ပြုပြီး",
    rejected: "ပယ်ချပြီး",
    approve: "အတည်ပြုရန်",
    reject: "ပယ်ချရန်",
    noMessages: "ဧည့်သည်စာတို မရှိသေးပါ။",
    viewOnly:
      "ကြည့်ရှုခွင့်သာ ရရှိထားပါသည်။ စီမံရန် ပိုင်ရှင် သို့မဟုတ် တည်းဖြတ်သူကို ဆက်သွယ်ပါ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function WeddingGuestbookDashboard({
  weddingId,
  slug,
  messages,
  canEdit,
}: {
  weddingId: string;
  slug: string;
  messages: Message[];
  canEdit: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const pendingCount = messages.filter(
    (message) => message.moderation_status === "pending",
  ).length;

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
      <div className="dashboard-card">
        <span className="stat-label">{t.pending}</span>
        <strong className="stat-value">{pendingCount}</strong>
      </div>
      {!canEdit && (
        <p className="form-message" role="status">
          {t.viewOnly}
        </p>
      )}
      {messages.length === 0 ? (
        <p className="empty-state" role="status">
          {t.noMessages}
        </p>
      ) : (
        <div className="wedding-list">
          {messages.map((message) => (
            <article className="wedding-row guestbook-message" key={message.id}>
              <div>
                <h2>{message.guest_name}</h2>
                <p>
                  {new Date(message.created_at).toLocaleDateString(
                    language === "my" ? "my-MM" : "en-US",
                    { dateStyle: "long", timeZone: "UTC" },
                  )}
                </p>
                <p className="guestbook-message-copy">{message.message}</p>
                <span className="status-pill">
                  {message.moderation_status === "pending"
                    ? t.pending
                    : message.moderation_status === "approved"
                      ? t.approved
                      : t.rejected}
                </span>
              </div>
              {canEdit && message.moderation_status === "pending" && (
                <div className="editor-actions">
                  <form action={moderateGuestbookAction}>
                    <input type="hidden" name="wedding_id" value={weddingId} />
                    <input type="hidden" name="message_id" value={message.id} />
                    <input
                      type="hidden"
                      name="moderation_status"
                      value="approved"
                    />
                    <Button className="dashboard-button" type="submit">
                      {t.approve}
                    </Button>
                  </form>
                  <form action={moderateGuestbookAction}>
                    <input type="hidden" name="wedding_id" value={weddingId} />
                    <input type="hidden" name="message_id" value={message.id} />
                    <input
                      type="hidden"
                      name="moderation_status"
                      value="rejected"
                    />
                    <Button className="dashboard-link-button" type="submit">
                      {t.reject}
                    </Button>
                  </form>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
