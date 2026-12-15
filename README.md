# EVER AFTER

EVER AFTER is a bilingual wedding invitation prototype and the foundation for a
multi-tenant wedding platform. The current public homepage is a visual prototype
with sample content; authenticated data workflows require a configured Supabase
project.

## Run locally

Use Node.js 20.19+, 22.13+, or 24+.

```sh
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000). The invitation, language
switch, and responsive layout work without Supabase.

## Supabase setup

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `NEXT_PUBLIC_SITE_URL` using your Supabase project settings.
3. For a linked hosted project, review and apply the migration with the Supabase CLI:

   ```sh
   supabase link --project-ref YOUR_PROJECT_REF
   supabase migration list --remote
   supabase db push --remote
   ```

   For local development, start Docker and the Supabase stack with
   `supabase start`, then apply migrations with `supabase db reset`.

4. Configure the Supabase Auth email redirect allowlist to include
   `${NEXT_PUBLIC_SITE_URL}/auth/callback`.

The app uses the anon key with cookie-based Supabase sessions and database RLS.
It does not use a service-role key. The migrations create tenant tables,
policies, public RSVP/guestbook RPCs, templates/plans, admin operations, and a
private media bucket. `.env.local` should contain only the documented app
variables; do not put a database connection string or service-role key in the
app environment. Never commit or share `.env.local`.

## Current scope

- Implemented: bilingual sample invitation, responsive visual system,
  interactive entrance with a skip control, authentication screens/actions,
  typed Supabase client setup, tenant/RLS migrations, public wedding rendering,
  personalized invitation lookup, tokenized RSVP, and moderated guestbook
  submission. The protected couple dashboard supports wedding setup, publishing,
  guest invitations and RSVP review, event/story editing, template selection,
  privacy settings, media uploads, a live countdown, and guestbook moderation.
  A private support center is available to couples, with an admin inbox for
  replies and status changes. An admin-only overview includes account status,
  manual subscription entitlements, template availability, and recent audit
  activity. Manual subscription changes do not process payments. The invitation
  includes restrained scroll reveals and honors reduced-motion preferences.
- Not yet production-complete: hosted database migration verification, payment
  checkout, custom-domain provisioning, email delivery, media transcoding, and
  end-to-end testing against a live Supabase project.

The RSVP content on the sample homepage remains a visual preview and does not
claim that a response was saved. Tokenized guest workflows use the Supabase RPCs
only when Supabase is configured.

See the [route inventory and user guide](./USER_GUIDE.md) for available pages,
setup details, and current workflow limitations.

## Validation

```sh
yarn lint
yarn typecheck
yarn test:e2e
yarn build
```
