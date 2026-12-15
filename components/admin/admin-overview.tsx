"use client";

import Link from "next/link";
import {
  setAccountStatusAction,
  setTemplateVisibilityAction,
  updateManualSubscriptionAction,
} from "@/app/dashboard/actions";
import type { Database } from "@/types/database";
import { useDashboardLanguage } from "@/components/dashboard/dashboard-language";

type Profile = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  "id" | "full_name" | "account_status" | "is_platform_admin" | "created_at"
>;
type Wedding = Pick<
  Database["public"]["Tables"]["weddings"]["Row"],
  "id" | "slug" | "status" | "owner_id" | "created_at"
>;
type Template = Pick<
  Database["public"]["Tables"]["templates"]["Row"],
  "id" | "slug" | "name" | "description" | "is_active" | "is_public"
>;
type Subscription = Pick<
  Database["public"]["Tables"]["subscriptions"]["Row"],
  "id" | "wedding_id" | "plan_id" | "status" | "provider" | "starts_at"
>;
type Plan = Pick<
  Database["public"]["Tables"]["subscription_plans"]["Row"],
  "id" | "slug" | "name" | "price_cents" | "currency"
>;
type AuditLog = Pick<
  Database["public"]["Tables"]["audit_logs"]["Row"],
  | "id"
  | "actor_id"
  | "wedding_id"
  | "action"
  | "target_type"
  | "target_id"
  | "created_at"
>;

const copy = {
  en: {
    title: "Platform overview",
    intro: "A high-level view of accounts, weddings, templates, and plans.",
    customers: "Accounts",
    weddings: "Weddings",
    published: "Published",
    subscriptions: "Subscriptions",
    accountList: "Recent accounts",
    weddingList: "Recent weddings",
    templateList: "Template library",
    subscriptionList: "Recent subscriptions",
    activity: "Recent platform activity",
    action: "Action",
    target: "Target",
    actor: "Actor",
    happened: "When",
    weddingCreated: "Wedding created",
    guestInvitationCreated: "Guest invitation created",
    templateSelected: "Wedding template selected",
    coverChanged: "Cover image changed",
    accountChanged: "Account status changed",
    templateChanged: "Template availability changed",
    supportTicketCreated: "Support request opened",
    supportTicketUpdated: "Support request status changed",
    subscriptionChanged: "Manual subscription entitlement changed",
    supportCenter: "Support center",
    manage: "Manage",
    publicPage: "Public page",
    saveManualPlan: "Save manual plan",
    manualPlanNote: "Admin-managed entitlement; no payment is processed.",
    externalPlanNote:
      "Provider-managed subscriptions are read-only here; checkout is not connected.",
    name: "Name",
    id: "Account ID",
    status: "Status",
    owner: "Owner ID",
    slug: "Website",
    template: "Template",
    plan: "Plan ID",
    provider: "Provider",
    active: "Active",
    hidden: "Hidden",
    admin: "Admin",
    customer: "Customer",
    noRows: "No records yet.",
    dashboard: "Couple dashboard",
    suspend: "Suspend account",
    reactivate: "Reactivate account",
    changeTemplate: "Change availability",
    updated: "The requested admin change was saved.",
    templateInUse:
      "A template assigned to a published wedding cannot be hidden.",
    activeStatus: "Active",
    suspendedStatus: "Suspended",
    draftStatus: "Draft",
    publishedStatus: "Published",
    archivedStatus: "Archived",
    manualStatus: "Manual",
    trialingStatus: "Trialing",
    pastDueStatus: "Past due",
    cancelledStatus: "Cancelled",
    stripeProvider: "Stripe",
    manualProvider: "Manual",
  },
  my: {
    title: "ပလက်ဖောင်း အနှစ်ချုပ်",
    intro:
      "အကောင့်၊ မင်္ဂလာ၊ ဒီဇိုင်းနှင့် အစီအစဉ်များကို အကျဉ်းချုပ်ကြည့်ရန်။",
    customers: "အကောင့်များ",
    weddings: "မင်္ဂလာများ",
    published: "ထုတ်ဝေပြီး",
    subscriptions: "စာရင်းသွင်းမှုများ",
    accountList: "နောက်ဆုံးအကောင့်များ",
    weddingList: "နောက်ဆုံးမင်္ဂလာများ",
    templateList: "ဒီဇိုင်းစာကြည့်တိုက်",
    subscriptionList: "နောက်ဆုံးစာရင်းသွင်းမှုများ",
    activity: "ပလက်ဖောင်း လုပ်ဆောင်ချက်များ",
    action: "လုပ်ဆောင်ချက်",
    target: "ပစ်မှတ်",
    actor: "လုပ်ဆောင်သူ",
    happened: "အချိန်",
    weddingCreated: "မင်္ဂလာဝက်ဘ်ဆိုက် ဖန်တီးခဲ့သည်",
    guestInvitationCreated: "ဧည့်သည်ဖိတ်စာ ဖန်တီးခဲ့သည်",
    templateSelected: "မင်္ဂလာဒီဇိုင်း ရွေးချယ်ခဲ့သည်",
    coverChanged: "မျက်နှာဖုံးဓာတ်ပုံ ပြောင်းလဲခဲ့သည်",
    accountChanged: "အကောင့်အခြေအနေ ပြောင်းလဲခဲ့သည်",
    templateChanged: "ဒီဇိုင်းအသုံးပြုခွင့် ပြောင်းလဲခဲ့သည်",
    supportTicketCreated: "အကူအညီတောင်းဆိုချက် ဖွင့်ခဲ့သည်",
    supportTicketUpdated: "အကူအညီတောင်းဆိုချက် အခြေအနေ ပြောင်းလဲခဲ့သည်",
    subscriptionChanged: "ကိုယ်တိုင်သတ်မှတ်ထားသော အစီအစဉ် ပြောင်းလဲခဲ့သည်",
    supportCenter: "အကူအညီစင်တာ",
    manage: "စီမံရန်",
    publicPage: "အများမြင်စာမျက်နှာ",
    saveManualPlan: "ကိုယ်တိုင်သတ်မှတ်ထားသော အစီအစဉ် သိမ်းရန်",
    manualPlanNote: "စီမံခန့်ခွဲသူက သတ်မှတ်ထားပြီး ငွေပေးချေမှု မလုပ်ဆောင်ပါ။",
    externalPlanNote:
      "ငွေပေးချေမှုစနစ်နှင့် ချိတ်ဆက်ထားခြင်းမရှိသဖြင့် ဤအစီအစဉ်ကို မပြင်ဆင်နိုင်ပါ။",
    name: "အမည်",
    id: "အကောင့် ID",
    status: "အခြေအနေ",
    owner: "ပိုင်ရှင် ID",
    slug: "ဝက်ဘ်ဆိုက်",
    template: "ဒီဇိုင်း",
    plan: "အစီအစဉ် ID",
    provider: "ဝန်ဆောင်မှုပေးသူ",
    active: "အသုံးပြုနေသည်",
    hidden: "ဝှက်ထားသည်",
    admin: "စီမံခန့်ခွဲသူ",
    customer: "အသုံးပြုသူ",
    noRows: "မှတ်တမ်းမရှိသေးပါ။",
    dashboard: "ဇနီးမောင်နှံ အလုပ်ခွင်",
    suspend: "အကောင့် ပိတ်ရန်",
    reactivate: "အကောင့် ပြန်ဖွင့်ရန်",
    changeTemplate: "အသုံးပြုနိုင်မှု ပြောင်းရန်",
    updated: "စီမံခန့်ခွဲမှု ပြောင်းလဲချက်ကို သိမ်းဆည်းပြီးပါပြီ။",
    templateInUse:
      "ထုတ်ဝေထားသော မင်္ဂလာတွင် အသုံးပြုနေသည့် ဒီဇိုင်းကို ဝှက်၍မရပါ။",
    activeStatus: "အသုံးပြုနေသည်",
    suspendedStatus: "ဆိုင်းငံ့ထားသည်",
    draftStatus: "မူကြမ်း",
    publishedStatus: "ထုတ်ဝေပြီး",
    archivedStatus: "သိမ်းဆည်းပြီး",
    manualStatus: "ကိုယ်တိုင်",
    trialingStatus: "အစမ်းသုံးနေသည်",
    pastDueStatus: "ငွေပေးချေရန် ကျန်ရှိသည်",
    cancelledStatus: "ပယ်ဖျက်ပြီး",
    stripeProvider: "Stripe",
    manualProvider: "ကိုယ်တိုင်",
  },
} satisfies Record<"en" | "my", Record<string, string>>;

export function AdminOverview({
  profiles,
  weddings,
  templates,
  subscriptions,
  plans,
  auditLogs,
  updated,
  templateInUse,
}: {
  profiles: Profile[];
  weddings: Wedding[];
  templates: Template[];
  subscriptions: Subscription[];
  plans: Plan[];
  auditLogs: AuditLog[];
  updated: boolean;
  templateInUse: boolean;
}) {
  const { language } = useDashboardLanguage();
  const t = copy[language];
  const publishedCount = weddings.filter(
    (wedding) => wedding.status === "published",
  ).length;
  const weddingStatus = (status: Wedding["status"]) =>
    status === "published"
      ? t.publishedStatus
      : status === "archived"
        ? t.archivedStatus
        : t.draftStatus;
  const subscriptionStatus = (status: Subscription["status"]) => {
    const labels: Record<Subscription["status"], string> = {
      active: t.activeStatus,
      cancelled: t.cancelledStatus,
      manual: t.manualStatus,
      past_due: t.pastDueStatus,
      trialing: t.trialingStatus,
    };
    return labels[status];
  };
  const actionLabels: Record<string, string> = {
    "wedding.created": t.weddingCreated,
    "guest.invitation_created": t.guestInvitationCreated,
    "wedding.template_selected": t.templateSelected,
    "wedding.cover_image_changed": t.coverChanged,
    "account.status_changed": t.accountChanged,
    "template.visibility_changed": t.templateChanged,
    "support.ticket_created": t.supportTicketCreated,
    "support.ticket_status_changed": t.supportTicketUpdated,
    "subscription.manual_entitlement_changed": t.subscriptionChanged,
  };

  return (
    <>
      <div className="dashboard-toolbar">
        <div>
          <h1>{t.title}</h1>
          <p className="dashboard-intro">{t.intro}</p>
        </div>
        <Link className="dashboard-link-button" href="/dashboard">
          {t.dashboard}
        </Link>
        <Link className="dashboard-link-button" href="/admin/support">
          {t.supportCenter}
        </Link>
      </div>
      {updated && (
        <p className="form-message form-message--success" role="status">
          {t.updated}
        </p>
      )}
      {templateInUse && (
        <p className="form-message form-message--error" role="alert">
          {t.templateInUse}
        </p>
      )}
      <div className="dashboard-cards">
        <article className="dashboard-card">
          <span className="stat-label">{t.customers}</span>
          <strong className="stat-value">{profiles.length}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.weddings}</span>
          <strong className="stat-value">{weddings.length}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.published}</span>
          <strong className="stat-value">{publishedCount}</strong>
        </article>
        <article className="dashboard-card">
          <span className="stat-label">{t.subscriptions}</span>
          <strong className="stat-value">{subscriptions.length}</strong>
        </article>
      </div>

      <section className="dashboard-section">
        <h2>{t.accountList}</h2>
        {profiles.length === 0 ? (
          <p className="empty-state">{t.noRows}</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.name}</th>
                  <th>{t.id}</th>
                  <th>{t.status}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {profiles.map((profile) => (
                  <tr key={profile.id}>
                    <td>
                      {profile.full_name ||
                        (profile.is_platform_admin ? t.admin : t.customer)}
                    </td>
                    <td>{profile.id}</td>
                    <td>
                      {profile.account_status === "active"
                        ? t.activeStatus
                        : t.suspendedStatus}
                    </td>
                    <td>
                      {!profile.is_platform_admin && (
                        <form action={setAccountStatusAction}>
                          <input
                            type="hidden"
                            name="profile_id"
                            value={profile.id}
                          />
                          <input
                            type="hidden"
                            name="account_status"
                            value={
                              profile.account_status === "active"
                                ? "suspended"
                                : "active"
                            }
                          />
                          <button className="admin-action-button" type="submit">
                            {profile.account_status === "active"
                              ? t.suspend
                              : t.reactivate}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>{t.weddingList}</h2>
        {weddings.length === 0 ? (
          <p className="empty-state">{t.noRows}</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.slug}</th>
                  <th>{t.status}</th>
                  <th>{t.owner}</th>
                  <th>{t.manage}</th>
                </tr>
              </thead>
              <tbody>
                {weddings.map((wedding) => (
                  <tr key={wedding.id}>
                    <td>{wedding.slug}</td>
                    <td>{weddingStatus(wedding.status)}</td>
                    <td>{wedding.owner_id}</td>
                    <td>
                      <div className="editor-actions">
                        <Link
                          className="dashboard-link-button"
                          href={`/dashboard/weddings/${wedding.id}/details`}
                        >
                          {t.manage}
                        </Link>
                        {wedding.status === "published" && (
                          <Link
                            className="dashboard-link-button"
                            href={`/w/${wedding.slug}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {t.publicPage}
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>{t.templateList}</h2>
        {templates.length === 0 ? (
          <p className="empty-state">{t.noRows}</p>
        ) : (
          <div className="template-grid">
            {templates.map((template) => (
              <article className="template-card" key={template.id}>
                <p className="eyebrow">
                  {template.is_active && template.is_public
                    ? t.active
                    : t.hidden}
                </p>
                <h2>{template.name}</h2>
                <small>{template.slug}</small>
                <form action={setTemplateVisibilityAction}>
                  <input type="hidden" name="template_id" value={template.id} />
                  <input
                    type="hidden"
                    name="is_active"
                    value={String(!(template.is_active && template.is_public))}
                  />
                  <input
                    type="hidden"
                    name="is_public"
                    value={String(!(template.is_active && template.is_public))}
                  />
                  <button className="admin-action-button" type="submit">
                    {t.changeTemplate}
                  </button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>{t.subscriptionList}</h2>
        {subscriptions.length === 0 ? (
          <p className="empty-state">{t.noRows}</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.status}</th>
                  <th>{t.provider}</th>
                  <th>{t.plan}</th>
                  <th>{t.weddings}</th>
                  <th>{t.manage}</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td>{subscriptionStatus(subscription.status)}</td>
                    <td>
                      {subscription.provider === "stripe"
                        ? t.stripeProvider
                        : t.manualProvider}
                    </td>
                    <td>
                      {plans.find((plan) => plan.id === subscription.plan_id)
                        ?.name ?? subscription.plan_id}
                    </td>
                    <td>
                      {weddings.find(
                        (wedding) => wedding.id === subscription.wedding_id,
                      )?.slug ?? subscription.wedding_id}
                    </td>
                    <td>
                      {subscription.provider === "manual" ? (
                        <form
                          className="admin-subscription-form"
                          action={updateManualSubscriptionAction}
                        >
                          <input
                            type="hidden"
                            name="subscription_id"
                            value={subscription.id}
                          />
                          <label>
                            {t.plan}
                            <select
                              name="plan_id"
                              defaultValue={subscription.plan_id}
                            >
                              {plans.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                  {plan.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            {t.status}
                            <select
                              name="status"
                              defaultValue={subscription.status}
                            >
                              <option value="manual">{t.manualStatus}</option>
                              <option value="active">{t.activeStatus}</option>
                              <option value="trialing">
                                {t.trialingStatus}
                              </option>
                              <option value="past_due">
                                {t.pastDueStatus}
                              </option>
                              <option value="cancelled">
                                {t.cancelledStatus}
                              </option>
                            </select>
                          </label>
                          <small>{t.manualPlanNote}</small>
                          <button
                            className="admin-action-button"
                            type="submit"
                            disabled={plans.length === 0}
                          >
                            {t.saveManualPlan}
                          </button>
                        </form>
                      ) : (
                        <small>{t.externalPlanNote}</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>{t.activity}</h2>
        {auditLogs.length === 0 ? (
          <p className="empty-state">{t.noRows}</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.action}</th>
                  <th>{t.target}</th>
                  <th>{t.actor}</th>
                  <th>{t.happened}</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((entry) => (
                  <tr key={entry.id}>
                    <td>{actionLabels[entry.action] ?? entry.action}</td>
                    <td>
                      {entry.target_type}
                      {entry.target_id
                        ? ` · ${entry.target_id.slice(0, 8)}`
                        : ""}
                    </td>
                    <td>{entry.actor_id?.slice(0, 8) ?? "—"}</td>
                    <td>
                      {new Intl.DateTimeFormat(
                        language === "my" ? "my-MM" : "en-US",
                        { dateStyle: "medium", timeStyle: "short" },
                      ).format(new Date(entry.created_at))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
