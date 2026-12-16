# EVER AFTER — Route Inventory and User Guide

This guide describes routes that currently exist in the app. A route appearing
here does not mean its Supabase-backed workflow has been tested against a live
project. Dashboard routes require a configured Supabase project and a signed-in
account with membership in the wedding.

## Route inventory

| Route                                | Purpose                                                                                                                                                           | Availability                                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `/`                                  | Bilingual Wai Yan Phyo & Eaindray Moe Sett Silk Ribbon invitation for February 6, 2027. Includes the RSVP dialog, Yangon venue and schedule, gallery, countdown, and gift popup. | Preview works without Supabase. RSVP saving requires the public RSVP migration and a published wedding with the matching slug. Guestbook replies use private guest links. |
| `/w/[slug]`                          | Public wedding website for a published, public wedding. Shows localized couple content, event details, and approved guestbook messages.                           | Requires Supabase configuration and a matching wedding record visible under RLS.                                      |
| `/invite/[token]`                    | Personalized guest invitation. The token is private and is used to show guest-specific details and RSVP/guestbook links.                                          | Requires a valid token for a published wedding.                                                                       |
| `/w/[slug]/rsvp?token=…`             | Submit or update an RSVP and optional notes. The slug must match the wedding belonging to the token.                                                              | Requires a valid invitation token and Supabase. Confirmation appears only after the server confirms the submission.   |
| `/w/[slug]/guestbook?token=…`        | Submit a guestbook message.                                                                                                                                       | Requires a valid invitation token and Supabase. Messages are pending moderation until approved.                       |
| `/login`                             | Sign in with email and password.                                                                                                                                  | Requires Supabase Auth configuration.                                                                                 |
| `/register`                          | Create an account and choose the invitation language.                                                                                                             | Requires Supabase Auth, a valid site URL, and email confirmation settings.                                            |
| `/forgot-password`                   | Request a password recovery email.                                                                                                                                | Requires Supabase Auth and a valid site URL.                                                                          |
| `/reset-password`                    | Set a new password after opening a valid recovery link.                                                                                                           | Requires an active recovery session.                                                                                  |
| `/auth/callback`                     | Internal callback used to exchange Supabase email-auth codes for a session.                                                                                       | Follow links from Supabase Auth email; this is not a page to open manually.                                           |
| `/dashboard`                         | View weddings connected to the signed-in account and create a wedding with bilingual couple names and details.                                                    | Requires Supabase Auth and a valid profile.                                                                           |
| `/dashboard/weddings/[id]/details`   | Edit bilingual couple names, wedding date, and location for a wedding.                                                                                            | Requires wedding membership with an editor or owner role.                                                             |
| `/dashboard/weddings/[id]/preview`   | Review publishing status and publish or unpublish a wedding.                                                                                                      | Requires wedding membership with an editor or owner role. A published wedding must have a valid public slug.          |
| `/dashboard/weddings/[id]/guests`    | Add guests, share private invitation links, and review RSVP attendance and notes.                                                                                 | Requires wedding membership; only owners and editors can create invitations. An active guest entitlement is required. |
| `/dashboard/weddings/[id]/events`    | Create and edit bilingual ceremony events, schedule, venue, and directions.                                                                                       | Requires wedding membership; only owners and editors can edit.                                                        |
| `/dashboard/weddings/[id]/story`     | Edit the public love-story section independently in English and Myanmar.                                                                                          | Requires wedding membership; only owners and editors can edit.                                                        |
| `/dashboard/weddings/[id]/design`    | Browse six visual presets and choose a template allowed by the wedding plan.                                                                                      | Requires wedding membership; template entitlements are enforced by the database.                                      |
| `/dashboard/weddings/[id]/media`     | Upload/remove gallery images and videos, add up to six audio tracks for random playback when the Silk Ribbon envelope opens, and set bilingual descriptions.       | Requires wedding membership; editors can upload supported files up to 10 MB.                                          |
| `/dashboard/weddings/[id]/guestbook` | Review guest messages and approve or reject pending messages.                                                                                                     | Requires wedding membership; only owners and editors can moderate.                                                    |
| `/dashboard/weddings/[id]/settings`  | Choose public or invitation-only visibility for the public website.                                                                                               | Requires wedding membership; only owners and editors can change settings.                                             |
| `/dashboard/support`                 | Create private support requests and read or reply to support conversations.                                                                                       | Requires a signed-in account; wedding association is limited to weddings you can access.                              |
| `/admin`                             | Review accounts, weddings, templates, subscriptions, and recent audit activity; suspend accounts, control templates, and update manual subscription entitlements. | Requires a signed-in profile with platform-admin access.                                                              |
| `/admin/support`                     | Review support requests, reply to users, and update request status.                                                                                               | Requires a signed-in profile with platform-admin access.                                                              |

`[slug]` and `[token]` are route parameters, not literal text. Treat invitation
tokens as private links; anyone who has a valid token can use that invitation.

### Routes and integrations not implemented

- Payment checkout, automatic email delivery, and custom-domain provisioning
  are not connected to external providers.
- Subscription changes in `/admin` apply manual entitlements only; they do not
  charge customers. Automated billing, provider webhooks, and payment
  reconciliation are not implemented.
- The support center provides ticket threads and status updates, but does not
  yet include email notifications, assignments, or file attachments.

## Setup guide

### Requirements

- Node.js 20.19+, 22.13+, or 24+
- Yarn
- A Supabase project for authentication and data-backed wedding routes
- Docker only if running the local Supabase stack

### Start the web app

```sh
cd ever-after
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

### Configure Supabase

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `NEXT_PUBLIC_SITE_URL`.
3. Do not add a database connection string or service-role key to `.env.local`.
   Keep that file private and out of version control.
4. In Supabase Auth, allow the callback URL
   `${NEXT_PUBLIC_SITE_URL}/auth/callback`.
5. Link and apply migrations to the hosted project:

   ```sh
   supabase link --project-ref YOUR_PROJECT_REF
   supabase migration list --remote
   supabase db push --remote
   ```

   Confirm the linked project and pending migration before applying it. The
   `--remote` flag matters: without it, `supabase db push` targets the local
   stack, which requires Docker and `supabase start`.

6. To use a local Supabase stack instead:

   ```sh
   supabase start
   supabase db reset
   ```

### Platform administrator setup

Admin access is never granted automatically. After creating and verifying the
intended admin account, a trusted project owner can promote that profile from
the Supabase SQL editor:

```sql
update public.profiles
set is_platform_admin = true
where id = (
  select id from auth.users where email = 'admin@example.com'
);
```

Replace the example email with the verified account, run this only in the
intended Supabase project, then sign in again and open `/admin`.

### Visitor guide

1. Open `/` and use the EN/MY controls to change language.
2. Select **Open** to unfold the envelope and view the invitation.
3. Explore the story, wedding-day details, gallery/lightbox, countdown, and
   floating controls. Automatic scrolling pauses when you interact with the
   page; use its control to resume it.
4. Use **Confirm attendance** to choose yes or no; attending guests enter their
   name and party size. RSVP saving needs the matching published Supabase wedding
   and the public RSVP migration. Gift payment QR details are pending from the
   couple. Guestbook replies use private guest links.

### Guest guide

Guests need a private link in the form `/invite/[token]`. From that page:

1. Choose EN or MY.
2. Open **Respond to invitation** to accept or decline and provide optional
   attendee/dietary details.
3. Open **Leave a note** to submit a guestbook message.
4. A guestbook message is not public until the couple approves it.

From a wedding's **Guests & RSVPs** page, an owner or editor can add a guest and
share the private link shown after creation. That link is displayed only once;
store or share it securely. The page also lists attendance and dietary notes
after a guest responds. Owners and editors can review and moderate guestbook
messages from the **Guestbook** page. Do not invent or guess invitation tokens.

### Account guide

- Use `/register` to create an account. Follow the confirmation email.
- Use `/login` to sign in.
- Use `/forgot-password` and the email link to recover an account.
- After signing in, use `/dashboard` to create or open a wedding. Set its
  bilingual details, then use its preview page to publish or unpublish it.
- Open **Guests & RSVPs** from wedding details to create private invitations
  and review responses.
- Use **Events**, **Love story**, **Design**, **Gallery**, and **Guestbook** from
  wedding details to manage the public sections.
- **Settings** lets an editor make the public site visible to everyone or
  invitation-only. Published invite-only sites remain available through guest
  invitation links.

## Current feature limits

- Wedding websites and guest workflows require configured Supabase data.
- The homepage is sample content, not a data-backed wedding.
- Payment checkout, custom-domain provisioning, automatic invitation emails,
  and server-side media transcoding are not integrated.
- The six designs are validated theme presets with different palettes,
  typography, and motion; fully independent page-layout engines are not yet
  available.
- Database migrations and RLS still need validation against a running
  Supabase/PostgreSQL instance before production use.
