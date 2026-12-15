"use client";

import Button from "@mui/material/Button";
import { useActionState } from "react";
import {
  createSupportTicketAction,
  replySupportTicketAction,
  updateSupportTicketStatusAction,
} from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "@/components/dashboard/dashboard-language";

type Ticket = Database["public"]["Tables"]["support_tickets"]["Row"];
type Message = Database["public"]["Tables"]["support_ticket_messages"]["Row"];
type WeddingOption = Pick<
  Database["public"]["Tables"]["weddings"]["Row"],
  "id" | "slug"
>;
type ProfileOption = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  "id" | "full_name"
>;

const initialState = { status: "idle" as const };
const copy = {
  en: {
    title: "Support center",
    intro:
      "Send a private request to the EVER AFTER team and follow replies here.",
    createTitle: "New support request",
    subject: "Subject",
    wedding: "Related wedding",
    general: "General question",
    message: "How can we help?",
    create: "Send request",
    sending: "Sending…",
    empty: "No support requests yet.",
    replies: "Conversation",
    reply: "Write a reply",
    sendReply: "Send reply",
    send: "Sending…",
    you: "You",
    support: "EVER AFTER support",
    requester: "Requester",
    relatedWedding: "Wedding",
    open: "Open",
    in_progress: "In progress",
    resolved: "Resolved",
    status: "Request status",
    updateStatus: "Update status",
    created: "Your request has been sent.",
    replied: "Your reply has been sent.",
    updated: "The request status has been updated.",
    validation: "Check the fields and try again.",
    create_failed: "The request could not be created.",
    reply_failed: "The reply could not be sent.",
    admin_required: "Platform administrator access is required.",
    update_failed: "The request status could not be updated.",
    noMessages: "No replies yet.",
  },
  my: {
    title: "အကူအညီစင်တာ",
    intro:
      "EVER AFTER အဖွဲ့ထံ သီးသန့်အကူအညီတောင်းခံပြီး အဖြေများကို ဤနေရာတွင် ကြည့်ပါ။",
    createTitle: "အကူအညီအသစ် တောင်းရန်",
    subject: "အကြောင်းအရာ",
    wedding: "သက်ဆိုင်သော မင်္ဂလာ",
    general: "အထွေထွေ မေးခွန်း",
    message: "မည်သို့ ကူညီပေးရမည်နည်း။",
    create: "တောင်းဆိုချက် ပို့ရန်",
    sending: "ပို့နေပါသည်…",
    empty: "အကူအညီတောင်းဆိုချက် မရှိသေးပါ။",
    replies: "စကားပြောမှတ်တမ်း",
    reply: "အကြောင်းပြန်ရန်",
    sendReply: "အကြောင်းပြန် ပို့ရန်",
    send: "ပို့နေပါသည်…",
    you: "သင်",
    support: "EVER AFTER အကူအညီအဖွဲ့",
    requester: "တောင်းဆိုသူ",
    relatedWedding: "မင်္ဂလာ",
    open: "ဖွင့်ထားသည်",
    in_progress: "ဆောင်ရွက်နေသည်",
    resolved: "ဖြေရှင်းပြီး",
    status: "တောင်းဆိုချက်အခြေအနေ",
    updateStatus: "အခြေအနေ ပြင်ဆင်ရန်",
    created: "သင့်တောင်းဆိုချက်ကို ပို့ပြီးပါပြီ။",
    replied: "သင့်အကြောင်းပြန်ချက်ကို ပို့ပြီးပါပြီ။",
    updated: "တောင်းဆိုချက်အခြေအနေကို ပြင်ဆင်ပြီးပါပြီ။",
    validation: "အကွက်များကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
    create_failed: "တောင်းဆိုချက်ကို ဖန်တီး၍မရပါ။",
    reply_failed: "အကြောင်းပြန်ချက်ကို ပို့၍မရပါ။",
    admin_required: "ပလက်ဖောင်းစီမံခန့်ခွဲသူသာ ပြင်ဆင်နိုင်ပါသည်။",
    update_failed: "တောင်းဆိုချက်အခြေအနေကို ပြင်ဆင်၍မရပါ။",
    noMessages: "အကြောင်းပြန်ချက် မရှိသေးပါ။",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

function TicketThread({
  ticket,
  messages,
  requesterName,
  weddingSlug,
  isAdmin,
}: {
  ticket: Ticket;
  messages: Message[];
  requesterName: string;
  weddingSlug: string | null;
  isAdmin: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messagesByCode: Record<string, string> = t;
  const [replyState, replyAction, replyPending] = useActionState(
    replySupportTicketAction,
    initialState,
  );
  const [statusState, statusAction, statusPending] = useActionState(
    updateSupportTicketStatusAction,
    initialState,
  );
  const statusLabel = t[ticket.status];
  const thread = messages
    .filter((message) => message.ticket_id === ticket.id)
    .sort((left, right) => left.created_at.localeCompare(right.created_at));

  return (
    <article className="support-ticket">
      <header className="support-ticket-header">
        <div>
          <p className="eyebrow">{t.status}</p>
          <h2>{ticket.subject}</h2>
          {isAdmin && (
            <p className="support-ticket-requester">
              {t.requester}: {requesterName || ticket.created_by.slice(0, 8)}
            </p>
          )}
          {weddingSlug && (
            <p className="support-ticket-requester">
              {t.relatedWedding}: {weddingSlug}
            </p>
          )}
        </div>
        <span className="status-pill">{statusLabel}</span>
      </header>

      <section className="support-thread" aria-label={t.replies}>
        {thread.length === 0 ? (
          <p className="empty-state">{t.noMessages}</p>
        ) : (
          thread.map((message) => (
            <article className="support-message" key={message.id}>
              <p>{message.message}</p>
              <small>
                {message.author_id === ticket.created_by
                  ? isAdmin
                    ? requesterName || t.requester
                    : t.you
                  : isAdmin
                    ? t.you
                    : t.support}
                {" · "}
                {new Intl.DateTimeFormat(
                  language === "my" ? "my-MM" : "en-US",
                  { dateStyle: "medium", timeStyle: "short" },
                ).format(new Date(message.created_at))}
              </small>
            </article>
          ))
        )}
      </section>

      {replyState.status === "success" && (
        <p className="form-message form-message--success" role="status">
          {messagesByCode[replyState.code ?? ""] ?? t.replied}
        </p>
      )}
      {replyState.status === "error" && (
        <p className="form-message form-message--error" role="alert">
          {messagesByCode[replyState.code ?? ""] ?? t.validation}
        </p>
      )}
      {ticket.status !== "resolved" && (
        <form className="support-reply-form" action={replyAction}>
          <input type="hidden" name="ticket_id" value={ticket.id} />
          <label>
            {t.reply}
            <textarea name="message" rows={3} maxLength={5000} required />
          </label>
          <Button
            className="dashboard-button"
            type="submit"
            disabled={replyPending}
          >
            {replyPending ? t.send : t.sendReply}
          </Button>
        </form>
      )}

      {isAdmin && (
        <form className="support-status-form" action={statusAction}>
          <input type="hidden" name="ticket_id" value={ticket.id} />
          <label>
            {t.status}
            <select name="status" defaultValue={ticket.status}>
              <option value="open">{t.open}</option>
              <option value="in_progress">{t.in_progress}</option>
              <option value="resolved">{t.resolved}</option>
            </select>
          </label>
          <Button
            className="dashboard-link-button"
            type="submit"
            disabled={statusPending}
          >
            {statusPending ? t.send : t.updateStatus}
          </Button>
          {statusState.status === "success" && (
            <span className="form-message--success" role="status">
              {messagesByCode[statusState.code ?? ""] ?? t.updated}
            </span>
          )}
          {statusState.status === "error" && (
            <span className="form-message--error" role="alert">
              {messagesByCode[statusState.code ?? ""] ?? t.update_failed}
            </span>
          )}
        </form>
      )}
    </article>
  );
}

export function SupportCenter({
  tickets,
  messages,
  weddings,
  profiles = [],
  isAdmin = false,
}: {
  tickets: Ticket[];
  messages: Message[];
  weddings: WeddingOption[];
  profiles?: ProfileOption[];
  isAdmin?: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const messagesByCode: Record<string, string> = t;
  const [createState, createAction, createPending] = useActionState(
    createSupportTicketAction,
    initialState,
  );

  return (
    <>
      <div className="dashboard-toolbar">
        <div>
          <h1>{t.title}</h1>
          <p className="dashboard-intro">{t.intro}</p>
        </div>
      </div>

      {!isAdmin && (
        <section className="dashboard-panel">
          <h2>{t.createTitle}</h2>
          <form className="editor-form" action={createAction}>
            <label>
              {t.subject}
              <input name="subject" minLength={3} maxLength={160} required />
            </label>
            <label>
              {t.wedding}
              <select name="wedding_id" defaultValue="">
                <option value="">{t.general}</option>
                {weddings.map((wedding) => (
                  <option value={wedding.id} key={wedding.id}>
                    {wedding.slug}
                  </option>
                ))}
              </select>
            </label>
            <label className="full-width">
              {t.message}
              <textarea name="message" rows={5} maxLength={5000} required />
            </label>
            {createState.status === "success" && (
              <p className="form-message form-message--success" role="status">
                {t.created}
              </p>
            )}
            {createState.status === "error" && (
              <p className="form-message form-message--error" role="alert">
                {messagesByCode[createState.code ?? ""] ?? t.validation}
              </p>
            )}
            <Button
              className="dashboard-button"
              type="submit"
              disabled={createPending}
            >
              {createPending ? t.sending : t.create}
            </Button>
          </form>
        </section>
      )}

      <section className="dashboard-section">
        <h2>{t.title}</h2>
        {tickets.length === 0 ? (
          <p className="empty-state" role="status">
            {t.empty}
          </p>
        ) : (
          <div className="support-ticket-list">
            {tickets.map((ticket) => (
              <TicketThread
                ticket={ticket}
                messages={messages}
                requesterName={
                  profiles.find((profile) => profile.id === ticket.created_by)
                    ?.full_name ?? ""
                }
                weddingSlug={
                  weddings.find((wedding) => wedding.id === ticket.wedding_id)
                    ?.slug ?? null
                }
                isAdmin={isAdmin}
                key={ticket.id}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
