create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'my')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  is_platform_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  theme_config jsonb not null default '{}'::jsonb check (jsonb_typeof(theme_config) = 'object'),
  is_system boolean not null default true,
  is_active boolean not null default true,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  template_id uuid references public.templates (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_public boolean not null default true,
  wedding_date timestamptz,
  timezone text not null default 'UTC',
  content_en jsonb not null default '{}'::jsonb check (jsonb_typeof(content_en) = 'object'),
  content_my jsonb not null default '{}'::jsonb check (jsonb_typeof(content_my) = 'object'),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_members (
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  member_role text not null default 'editor' check (member_role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (wedding_id, profile_id)
);

create unique index if not exists wedding_members_one_owner
  on public.wedding_members (wedding_id) where member_role = 'owner';
create index if not exists wedding_members_profile_idx on public.wedding_members (profile_id);
create index if not exists weddings_owner_idx on public.weddings (owner_id);
create index if not exists weddings_published_slug_idx on public.weddings (slug) where status = 'published' and is_public;

create table if not exists public.wedding_settings (
  wedding_id uuid primary key references public.weddings (id) on delete cascade,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  privacy text not null default 'public' check (privacy in ('public', 'invite_only')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_sections (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  section_key text not null check (section_key ~ '^[a-z][a-z0-9_-]*$'),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  content_en jsonb not null default '{}'::jsonb check (jsonb_typeof(content_en) = 'object'),
  content_my jsonb not null default '{}'::jsonb check (jsonb_typeof(content_my) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (wedding_id, section_key)
);
create index if not exists wedding_sections_order_idx on public.wedding_sections (wedding_id, sort_order);

create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  title_en text not null,
  title_my text not null default '',
  description_en text not null default '',
  description_my text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue_name_en text not null default '',
  venue_name_my text not null default '',
  address text not null default '',
  directions_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);
create index if not exists wedding_events_order_idx on public.wedding_events (wedding_id, sort_order, starts_at);

create table if not exists public.wedding_media (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  storage_path text not null unique,
  media_type text not null check (media_type in ('image', 'video')),
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  alt_en text not null default '',
  alt_my text not null default '',
  section_key text not null default 'gallery',
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wedding_media_order_idx on public.wedding_media (wedding_id, section_key, sort_order);
create unique index if not exists wedding_media_one_cover_idx on public.wedding_media (wedding_id) where is_cover;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  name_en text not null,
  name_my text not null default '',
  email text,
  phone text,
  group_name text not null default '',
  max_attendees integer not null default 1 check (max_attendees between 1 and 20),
  invitation_status text not null default 'pending' check (invitation_status in ('pending', 'sent', 'opened')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists guests_wedding_idx on public.guests (wedding_id, name_en);
create unique index if not exists guests_wedding_email_idx on public.guests (wedding_id, lower(email)) where email is not null;

create table if not exists public.guest_invitation_tokens (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  guest_id uuid not null references public.guests (id) on delete cascade,
  token_hash bytea not null unique,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists invitation_tokens_guest_idx on public.guest_invitation_tokens (guest_id);

create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  guest_id uuid not null references public.guests (id) on delete cascade,
  is_attending boolean not null,
  attendee_count integer not null check (attendee_count between 0 and 20),
  dietary_notes text not null default '' check (char_length(dietary_notes) <= 500),
  message text not null default '' check (char_length(message) <= 1000),
  responded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (guest_id),
  check ((is_attending and attendee_count >= 1) or (not is_attending and attendee_count = 0))
);
create index if not exists rsvp_wedding_attendance_idx on public.rsvp_responses (wedding_id, is_attending);

create table if not exists public.guestbook_messages (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  message text not null check (char_length(message) between 1 and 1200),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected')),
  moderated_by uuid references public.profiles (id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists guestbook_public_idx on public.guestbook_messages (wedding_id, created_at desc) where moderation_status = 'approved';

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'USD',
  entitlements jsonb not null default '{}'::jsonb check (jsonb_typeof(entitlements) = 'object'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null unique references public.weddings (id) on delete cascade,
  plan_id uuid not null references public.subscription_plans (id) on delete restrict,
  status text not null default 'manual' check (status in ('manual', 'trialing', 'active', 'past_due', 'cancelled')),
  provider text not null default 'manual' check (provider in ('manual', 'stripe')),
  provider_reference text,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_domains (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  domain_name text not null unique,
  verification_token text not null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (domain_name = lower(domain_name))
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  wedding_id uuid references public.weddings (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);
create index if not exists audit_logs_wedding_idx on public.audit_logs (wedding_id, created_at desc);

create table if not exists public.public_submission_limits (
  token_hash bytea not null,
  action text not null check (action in ('rsvp', 'guestbook')),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1,
  primary key (token_hash, action)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_platform_admin and p.account_status = 'active'
  );
$$;

create or replace function public.has_wedding_role(p_wedding_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1 from public.wedding_members m
    join public.profiles p on p.id = m.profile_id
    where m.wedding_id = p_wedding_id
      and m.profile_id = (select auth.uid())
      and m.member_role = any (p_roles)
      and p.account_status = 'active'
  );
$$;

create or replace function public.is_wedding_creator(p_wedding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.weddings w
    where w.id = p_wedding_id and w.owner_id = (select auth.uid())
  );
$$;

create or replace function public.can_read_wedding(p_wedding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select public.is_platform_admin()
    or public.has_wedding_role(p_wedding_id, array['owner', 'editor', 'viewer'])
    or exists (
      select 1
      from public.weddings w
      left join public.wedding_settings settings on settings.wedding_id = w.id
      where w.id = p_wedding_id
        and w.status = 'published'
        and w.is_public
        and coalesce(settings.privacy, 'public') = 'public'
    );
$$;

create or replace function public.can_edit_wedding(p_wedding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth, pg_temp
as $$
  select public.is_platform_admin()
    or public.has_wedding_role(p_wedding_id, array['owner', 'editor']);
$$;

create or replace function public.prevent_wedding_owner_change()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.owner_id is distinct from old.owner_id and not public.is_platform_admin() then
    raise exception 'wedding owner cannot be changed directly' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_wedding_owner_change on public.weddings;
create trigger prevent_wedding_owner_change
  before update of owner_id on public.weddings
  for each row execute function public.prevent_wedding_owner_change();

create or replace function public.create_guest_invitation(
  p_wedding_id uuid,
  p_name_en text,
  p_name_my text,
  p_email text,
  p_phone text,
  p_group_name text,
  p_max_attendees integer,
  p_token_hash_hex text
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_guest_id uuid;
  v_guest_limit integer;
  v_guest_count bigint;
begin
  if not public.can_edit_wedding(p_wedding_id) then
    raise exception 'wedding access denied' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_name_en, ''))) not between 1 and 120
    or char_length(coalesce(p_name_my, '')) > 120
    or char_length(coalesce(p_email, '')) > 320
    or char_length(coalesce(p_phone, '')) > 40
    or char_length(coalesce(p_group_name, '')) > 80
    or p_max_attendees not between 1 and 20
    or p_token_hash_hex is null
    or p_token_hash_hex !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid guest invitation details' using errcode = '22023';
  end if;

  select (plan.entitlements ->> 'guest_limit')::integer into v_guest_limit
  from public.subscriptions subscription
  join public.subscription_plans plan on plan.id = subscription.plan_id
  where subscription.wedding_id = p_wedding_id
    and subscription.status in ('manual', 'active', 'trialing')
    and plan.is_active;
  if v_guest_limit is null then
    raise exception 'an active guest entitlement is required' using errcode = 'P0001';
  end if;
  select count(*) into v_guest_count from public.guests where wedding_id = p_wedding_id;
  if v_guest_count >= v_guest_limit then
    raise exception 'guest limit reached for this plan' using errcode = 'P0001';
  end if;

  insert into public.guests (wedding_id, name_en, name_my, email, phone, group_name, max_attendees)
  values (
    p_wedding_id,
    btrim(p_name_en),
    btrim(coalesce(p_name_my, '')),
    nullif(lower(btrim(coalesce(p_email, ''))), ''),
    nullif(btrim(coalesce(p_phone, '')), ''),
    btrim(coalesce(p_group_name, '')),
    p_max_attendees
  )
  returning id into v_guest_id;
  insert into public.guest_invitation_tokens (wedding_id, guest_id, token_hash)
  values (p_wedding_id, v_guest_id, decode(p_token_hash_hex, 'hex'));
  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id)
  values ((select auth.uid()), p_wedding_id, 'guest.invitation_created', 'guest', v_guest_id::text);
  return v_guest_id;
end;
$$;

create or replace function public.create_wedding(
  p_slug text,
  p_wedding_date timestamptz,
  p_timezone text,
  p_content_en jsonb,
  p_content_my jsonb,
  p_template_slug text
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_owner uuid := (select auth.uid());
  v_template_id uuid;
  v_wedding_id uuid;
  v_plan_id uuid;
begin
  if v_owner is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;
  if not exists (
    select 1 from public.profiles p where p.id = v_owner and p.account_status = 'active'
  ) then
    raise exception 'active profile required' using errcode = '42501';
  end if;
  if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(p_slug) > 80 then
    raise exception 'invalid wedding slug' using errcode = '22023';
  end if;
  if p_wedding_date is null or p_timezone is null or char_length(p_timezone) > 80 then
    raise exception 'wedding date and timezone are required' using errcode = '22023';
  end if;
  if jsonb_typeof(p_content_en) <> 'object' or jsonb_typeof(p_content_my) <> 'object' then
    raise exception 'localized wedding content must be an object' using errcode = '22023';
  end if;

  select id into v_template_id from public.templates
  where slug = p_template_slug and is_active and is_public;
  if v_template_id is null then
    raise exception 'template is unavailable' using errcode = '22023';
  end if;
  select id into v_plan_id from public.subscription_plans where slug = 'essential' and is_active;
  if v_plan_id is null then
    raise exception 'default subscription plan is unavailable' using errcode = 'P0001';
  end if;

  insert into public.weddings (owner_id, template_id, slug, wedding_date, timezone, content_en, content_my)
  values (v_owner, v_template_id, p_slug, p_wedding_date, p_timezone, p_content_en, p_content_my)
  returning id into v_wedding_id;
  insert into public.wedding_members (wedding_id, profile_id, member_role)
  values (v_wedding_id, v_owner, 'owner');
  insert into public.wedding_settings (wedding_id) values (v_wedding_id);
  insert into public.subscriptions (wedding_id, plan_id, status, provider, created_by)
  values (v_wedding_id, v_plan_id, 'manual', 'manual', v_owner);
  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id)
  values (v_owner, v_wedding_id, 'wedding.created', 'wedding', v_wedding_id::text);
  return v_wedding_id;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'preferred_language' = 'my' then 'my' else 'en' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists auth_user_profile_created on auth.users;
create trigger auth_user_profile_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

do $$
declare
  v_table text;
begin
  foreach v_table in array array[
    'profiles', 'templates', 'weddings', 'wedding_settings', 'wedding_sections',
    'wedding_events', 'wedding_media', 'guests', 'rsvp_responses',
    'subscriptions', 'custom_domains'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', v_table);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      v_table
    );
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.wedding_settings enable row level security;
alter table public.wedding_sections enable row level security;
alter table public.wedding_events enable row level security;
alter table public.wedding_media enable row level security;
alter table public.guests enable row level security;
alter table public.guest_invitation_tokens enable row level security;
alter table public.rsvp_responses enable row level security;
alter table public.guestbook_messages enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.custom_domains enable row level security;
alter table public.audit_logs enable row level security;
alter table public.public_submission_limits enable row level security;

drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and is_platform_admin = false and account_status = 'active');
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles
  for update to authenticated
  using (public.is_platform_admin())
  with check (public.is_platform_admin());

drop policy if exists templates_read_active on public.templates;
create policy templates_read_active on public.templates
  for select to anon, authenticated using ((is_active and is_public) or public.is_platform_admin());
drop policy if exists templates_admin_insert on public.templates;
create policy templates_admin_insert on public.templates
  for insert to authenticated with check (public.is_platform_admin());
drop policy if exists templates_admin_update on public.templates;
create policy templates_admin_update on public.templates
  for update to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
drop policy if exists templates_admin_delete on public.templates;
create policy templates_admin_delete on public.templates
  for delete to authenticated using (public.is_platform_admin());

drop policy if exists weddings_read_public_or_member on public.weddings;
create policy weddings_read_public_or_member on public.weddings
  for select to anon, authenticated
  using (public.can_read_wedding(id));
drop policy if exists weddings_create_owner on public.weddings;
drop policy if exists weddings_update_editor on public.weddings;
create policy weddings_update_editor on public.weddings
  for update to authenticated
  using (public.can_edit_wedding(id))
  with check (public.can_edit_wedding(id));
drop policy if exists weddings_delete_owner on public.weddings;
create policy weddings_delete_owner on public.weddings
  for delete to authenticated
  using (public.has_wedding_role(id, array['owner']) or public.is_platform_admin());

drop policy if exists wedding_members_read_related on public.wedding_members;
create policy wedding_members_read_related on public.wedding_members
  for select to authenticated
  using (profile_id = (select auth.uid()) or public.has_wedding_role(wedding_id, array['owner', 'editor', 'viewer']) or public.is_platform_admin());
drop policy if exists wedding_members_insert_owner on public.wedding_members;
create policy wedding_members_insert_owner on public.wedding_members
  for insert to authenticated
  with check (
    (profile_id = (select auth.uid()) and member_role = 'owner' and public.is_wedding_creator(wedding_id))
    or public.has_wedding_role(wedding_id, array['owner'])
    or public.is_platform_admin()
  );
drop policy if exists wedding_members_update_owner on public.wedding_members;
create policy wedding_members_update_owner on public.wedding_members
  for update to authenticated
  using (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin())
  with check (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin());
drop policy if exists wedding_members_delete_owner on public.wedding_members;
create policy wedding_members_delete_owner on public.wedding_members
  for delete to authenticated using (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin());

drop policy if exists wedding_settings_read_related on public.wedding_settings;
create policy wedding_settings_read_related on public.wedding_settings
  for select to anon, authenticated using (public.can_read_wedding(wedding_id));
drop policy if exists wedding_settings_write_editors on public.wedding_settings;
create policy wedding_settings_write_editors on public.wedding_settings
  for all to authenticated
  using (public.can_edit_wedding(wedding_id))
  with check (public.can_edit_wedding(wedding_id));

drop policy if exists wedding_sections_read_related on public.wedding_sections;
create policy wedding_sections_read_related on public.wedding_sections
  for select to anon, authenticated using (public.can_read_wedding(wedding_id));
drop policy if exists wedding_sections_write_editors on public.wedding_sections;
create policy wedding_sections_write_editors on public.wedding_sections
  for all to authenticated
  using (public.can_edit_wedding(wedding_id))
  with check (public.can_edit_wedding(wedding_id));

drop policy if exists wedding_events_read_related on public.wedding_events;
create policy wedding_events_read_related on public.wedding_events
  for select to anon, authenticated using (public.can_read_wedding(wedding_id));
drop policy if exists wedding_events_write_editors on public.wedding_events;
create policy wedding_events_write_editors on public.wedding_events
  for all to authenticated using (public.can_edit_wedding(wedding_id)) with check (public.can_edit_wedding(wedding_id));

drop policy if exists wedding_media_read_related on public.wedding_media;
create policy wedding_media_read_related on public.wedding_media
  for select to anon, authenticated using (public.can_read_wedding(wedding_id));
drop policy if exists wedding_media_write_editors on public.wedding_media;
create policy wedding_media_write_editors on public.wedding_media
  for all to authenticated using (public.can_edit_wedding(wedding_id)) with check (public.can_edit_wedding(wedding_id));

drop policy if exists guests_read_members on public.guests;
create policy guests_read_members on public.guests
  for select to authenticated using (public.can_read_wedding(wedding_id) and (public.has_wedding_role(wedding_id, array['owner', 'editor', 'viewer']) or public.is_platform_admin()));
drop policy if exists guests_write_editors on public.guests;
create policy guests_write_editors on public.guests
  for all to authenticated using (public.can_edit_wedding(wedding_id)) with check (public.can_edit_wedding(wedding_id));

drop policy if exists invitation_tokens_read_members on public.guest_invitation_tokens;
create policy invitation_tokens_read_members on public.guest_invitation_tokens
  for select to authenticated using (public.can_edit_wedding(wedding_id));
drop policy if exists invitation_tokens_write_members on public.guest_invitation_tokens;
create policy invitation_tokens_write_members on public.guest_invitation_tokens
  for all to authenticated using (public.can_edit_wedding(wedding_id)) with check (public.can_edit_wedding(wedding_id));

drop policy if exists rsvp_responses_read_members on public.rsvp_responses;
create policy rsvp_responses_read_members on public.rsvp_responses
  for select to authenticated using (public.can_read_wedding(wedding_id) and (public.has_wedding_role(wedding_id, array['owner', 'editor', 'viewer']) or public.is_platform_admin()));

drop policy if exists guestbook_read_approved_or_members on public.guestbook_messages;
create policy guestbook_read_approved_or_members on public.guestbook_messages
  for select to anon, authenticated using (
    (moderation_status = 'approved' and public.can_read_wedding(wedding_id))
    or public.has_wedding_role(wedding_id, array['owner', 'editor', 'viewer'])
    or public.is_platform_admin()
  );
drop policy if exists guestbook_moderate on public.guestbook_messages;
create policy guestbook_moderate on public.guestbook_messages
  for update to authenticated
  using (public.can_edit_wedding(wedding_id))
  with check (public.can_edit_wedding(wedding_id));
drop policy if exists guestbook_delete on public.guestbook_messages;
create policy guestbook_delete on public.guestbook_messages
  for delete to authenticated using (public.can_edit_wedding(wedding_id));

drop policy if exists subscription_plans_read_active on public.subscription_plans;
create policy subscription_plans_read_active on public.subscription_plans
  for select to anon, authenticated using (is_active or public.is_platform_admin());
drop policy if exists subscription_plans_admin_write on public.subscription_plans;
create policy subscription_plans_admin_write on public.subscription_plans
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());

drop policy if exists subscriptions_read_owner_or_admin on public.subscriptions;
create policy subscriptions_read_owner_or_admin on public.subscriptions
  for select to authenticated
  using (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin());
drop policy if exists subscriptions_admin_write on public.subscriptions;
create policy subscriptions_admin_write on public.subscriptions
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());

drop policy if exists custom_domains_read_owner_or_admin on public.custom_domains;
create policy custom_domains_read_owner_or_admin on public.custom_domains
  for select to authenticated using (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin());
drop policy if exists custom_domains_write_owner_or_admin on public.custom_domains;
create policy custom_domains_write_owner_or_admin on public.custom_domains
  for all to authenticated
  using (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin())
  with check (public.has_wedding_role(wedding_id, array['owner']) or public.is_platform_admin());

drop policy if exists audit_logs_admin_read on public.audit_logs;
create policy audit_logs_admin_read on public.audit_logs
  for select to authenticated using (public.is_platform_admin());
drop policy if exists audit_logs_admin_insert on public.audit_logs;
create policy audit_logs_admin_insert on public.audit_logs
  for insert to authenticated with check (public.is_platform_admin());

create or replace function public.record_public_submission(p_token text, p_action text)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_hash bytea;
  v_count integer;
begin
  if p_token is null or char_length(p_token) < 32 or char_length(p_token) > 128
    or p_token !~ '^[A-Za-z0-9_-]+$' then
    raise exception 'invalid invitation token' using errcode = '22023';
  end if;
  if p_action not in ('rsvp', 'guestbook') then
    raise exception 'invalid submission action' using errcode = '22023';
  end if;

  v_hash := extensions.digest(convert_to(p_token, 'UTF8'), 'sha256');
  insert into public.public_submission_limits (token_hash, action, window_started_at, request_count)
  values (v_hash, p_action, now(), 1)
  on conflict (token_hash, action) do update
  set request_count = case
        when public.public_submission_limits.window_started_at < now() - interval '10 minutes' then 1
        else public.public_submission_limits.request_count + 1
      end,
      window_started_at = case
        when public.public_submission_limits.window_started_at < now() - interval '10 minutes' then now()
        else public.public_submission_limits.window_started_at
      end
  returning request_count into v_count;

  if v_count > 8 then
    raise exception 'submission rate limit exceeded' using errcode = 'P0001';
  end if;
end;
$$;

create or replace function public.resolve_invitation(p_token text)
returns table (
  wedding_slug text,
  guest_name_en text,
  guest_name_my text,
  wedding_title_en text,
  wedding_title_my text,
  content_en jsonb,
  content_my jsonb,
  wedding_date timestamptz,
  timezone text,
  template_slug text,
  theme_config jsonb,
  max_attendees integer
)
language sql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
  select w.slug, g.name_en, g.name_my,
    coalesce(w.content_en ->> 'title', ''),
    coalesce(w.content_my ->> 'title', ''),
    w.content_en, w.content_my, w.wedding_date, w.timezone,
    t.slug, coalesce(t.theme_config, '{}'::jsonb), g.max_attendees
  from public.guest_invitation_tokens token
  join public.guests g on g.id = token.guest_id and g.wedding_id = token.wedding_id
  join public.weddings w on w.id = token.wedding_id
  left join public.templates t on t.id = w.template_id
  where token.token_hash = extensions.digest(convert_to(p_token, 'UTF8'), 'sha256')
    and p_token is not null and char_length(p_token) between 32 and 128
    and p_token ~ '^[A-Za-z0-9_-]+$'
    and token.revoked_at is null
    and (token.expires_at is null or token.expires_at > now())
    and w.status = 'published';
$$;

create or replace function public.submit_rsvp(
  p_token text,
  p_is_attending boolean,
  p_attendee_count integer,
  p_dietary_notes text default '',
  p_message text default ''
)
returns table (wedding_slug text, guest_name_en text, guest_name_my text)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_guest public.guests%rowtype;
  v_wedding public.weddings%rowtype;
begin
  if p_is_attending is null or p_attendee_count is null or p_attendee_count < 0 or p_attendee_count > 20
    or char_length(coalesce(p_dietary_notes, '')) > 500
    or char_length(coalesce(p_message, '')) > 1000
    or (p_is_attending and p_attendee_count < 1)
    or (not p_is_attending and p_attendee_count <> 0) then
    raise exception 'invalid RSVP values' using errcode = '22023';
  end if;

  select g.* into v_guest
  from public.guest_invitation_tokens token
  join public.guests g on g.id = token.guest_id and g.wedding_id = token.wedding_id
  join public.weddings w on w.id = token.wedding_id
  where token.token_hash = extensions.digest(convert_to(p_token, 'UTF8'), 'sha256')
    and token.revoked_at is null
    and (token.expires_at is null or token.expires_at > now())
    and w.status = 'published';

  if v_guest.id is null then
    raise exception 'invitation is invalid or unavailable' using errcode = 'P0001';
  end if;
  perform public.record_public_submission(p_token, 'rsvp');
  if p_is_attending and p_attendee_count > v_guest.max_attendees then
    raise exception 'attendee count exceeds invitation limit' using errcode = '22023';
  end if;

  insert into public.rsvp_responses (
    wedding_id, guest_id, is_attending, attendee_count, dietary_notes, message, responded_at
  ) values (
    v_guest.wedding_id, v_guest.id, p_is_attending, p_attendee_count,
    btrim(coalesce(p_dietary_notes, '')), btrim(coalesce(p_message, '')), now()
  )
  on conflict (guest_id) do update set
    is_attending = excluded.is_attending,
    attendee_count = excluded.attendee_count,
    dietary_notes = excluded.dietary_notes,
    message = excluded.message,
    responded_at = now();

  select w.* into v_wedding from public.weddings w where w.id = v_guest.wedding_id;
  return query select v_wedding.slug, v_guest.name_en, v_guest.name_my;
end;
$$;

create or replace function public.submit_guestbook(
  p_token text,
  p_guest_name text,
  p_message text
)
returns table (wedding_slug text, moderation_status text)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_guest public.guests%rowtype;
  v_wedding_slug text;
begin
  if char_length(btrim(coalesce(p_guest_name, ''))) not between 1 and 120
    or char_length(btrim(coalesce(p_message, ''))) not between 1 and 1200 then
    raise exception 'invalid guestbook message' using errcode = '22023';
  end if;

  select g.* into v_guest
  from public.guest_invitation_tokens token
  join public.guests g on g.id = token.guest_id and g.wedding_id = token.wedding_id
  join public.weddings w on w.id = token.wedding_id
  where token.token_hash = extensions.digest(convert_to(p_token, 'UTF8'), 'sha256')
    and token.revoked_at is null
    and (token.expires_at is null or token.expires_at > now())
    and w.status = 'published';
  if v_guest.id is null then
    raise exception 'invitation is invalid or unavailable' using errcode = 'P0001';
  end if;
  perform public.record_public_submission(p_token, 'guestbook');

  insert into public.guestbook_messages (wedding_id, guest_id, guest_name, message)
  values (v_guest.wedding_id, v_guest.id, btrim(p_guest_name), btrim(p_message));
  select w.slug into v_wedding_slug from public.weddings w where w.id = v_guest.wedding_id;
  return query select v_wedding_slug, 'pending'::text;
end;
$$;

revoke all on function public.record_public_submission(text, text) from public, anon, authenticated;
revoke all on function public.resolve_invitation(text) from public;
revoke all on function public.submit_rsvp(text, boolean, integer, text, text) from public;
revoke all on function public.submit_guestbook(text, text, text) from public;
grant execute on function public.resolve_invitation(text) to anon, authenticated;
grant execute on function public.submit_rsvp(text, boolean, integer, text, text) to anon, authenticated;
grant execute on function public.submit_guestbook(text, text, text) to anon, authenticated;
revoke all on function public.create_wedding(text, timestamptz, text, jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.create_guest_invitation(uuid, text, text, text, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.create_wedding(text, timestamptz, text, jsonb, jsonb, text) to authenticated;
grant execute on function public.create_guest_invitation(uuid, text, text, text, text, text, integer, text) to authenticated;

revoke all on public.public_submission_limits from anon, authenticated;

insert into public.templates (slug, name, description, theme_config)
values
  ('everlasting-ivory', 'Everlasting Ivory', 'Classic luxury with quiet editorial detail.', '{"palette":"ivory","motion":"classic","font":"editorial"}'::jsonb),
  ('garden-of-dreams', 'Garden of Dreams', 'Organic florals and gentle romantic movement.', '{"palette":"garden","motion":"organic","font":"romantic"}'::jsonb),
  ('champagne-cinema', 'Champagne Cinema', 'Cinematic imagery and dramatic typography.', '{"palette":"cinema","motion":"cinematic","font":"editorial"}'::jsonb)
on conflict (slug) do nothing;

insert into public.subscription_plans (slug, name, description, price_cents, currency, entitlements)
values
  ('essential', 'Essential', 'A beautiful invitation for your celebration.', 0, 'USD', '{"published_websites":1,"templates":["everlasting-ivory"],"guest_limit":100,"media_bytes":104857600}'::jsonb),
  ('premium', 'Premium', 'More ways to make the invitation your own.', 0, 'USD', '{"published_websites":1,"templates":["everlasting-ivory","garden-of-dreams"],"guest_limit":500,"media_bytes":1073741824}'::jsonb),
  ('signature', 'Signature', 'The complete bespoke wedding experience.', 0, 'USD', '{"published_websites":3,"templates":["everlasting-ivory","garden-of-dreams","champagne-cinema"],"guest_limit":2000,"media_bytes":5368709120}'::jsonb)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-media',
  'wedding-media',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists wedding_media_public_read on storage.objects;
create policy wedding_media_public_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'wedding-media'
    and exists (
      select 1 from public.weddings w
      where w.id::text = split_part(name, '/', 1)
        and public.can_read_wedding(w.id)
    )
  );
drop policy if exists wedding_media_member_insert on storage.objects;
create policy wedding_media_member_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'wedding-media'
    and public.can_edit_wedding(
      (select w.id from public.weddings w where w.id::text = split_part(name, '/', 1))
    )
  );
drop policy if exists wedding_media_member_update on storage.objects;
create policy wedding_media_member_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'wedding-media'
    and public.can_edit_wedding(
      (select w.id from public.weddings w where w.id::text = split_part(name, '/', 1))
    )
  )
  with check (
    bucket_id = 'wedding-media'
    and public.can_edit_wedding(
      (select w.id from public.weddings w where w.id::text = split_part(name, '/', 1))
    )
  );
drop policy if exists wedding_media_member_delete on storage.objects;
create policy wedding_media_member_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'wedding-media'
    and public.can_edit_wedding(
      (select w.id from public.weddings w where w.id::text = split_part(name, '/', 1))
    )
  );
