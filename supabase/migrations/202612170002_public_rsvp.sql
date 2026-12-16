create table if not exists public.public_rsvp_limits (
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  request_hash text not null check (request_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1,
  primary key (wedding_id, request_hash)
);

alter table public.public_rsvp_limits enable row level security;
revoke all on public.public_rsvp_limits from public, anon, authenticated;

create or replace function public.submit_public_rsvp(
  p_slug text,
  p_guest_name text,
  p_is_attending boolean,
  p_attendee_count integer,
  p_request_hash text
)
returns table (wedding_id uuid, guest_name text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_wedding_id uuid;
  v_guest_id uuid;
  v_count integer;
  v_guest_name text := btrim(coalesce(p_guest_name, ''));
begin
  if p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or char_length(p_slug) > 80
    or char_length(v_guest_name) not between 1 and 120
    or p_is_attending is null
    or p_attendee_count is null
    or p_attendee_count < 0 or p_attendee_count > 20
    or (p_is_attending and p_attendee_count < 1)
    or (not p_is_attending and p_attendee_count <> 0)
    or p_request_hash is null or p_request_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid public RSVP values' using errcode = '22023';
  end if;

  select w.id into v_wedding_id
  from public.weddings w
  where w.slug = p_slug and w.status = 'published' and w.is_public;

  if v_wedding_id is null then
    raise exception 'public wedding is unavailable' using errcode = 'P0001';
  end if;

  insert into public.public_rsvp_limits (
    wedding_id, request_hash, window_started_at, request_count
  ) values (v_wedding_id, p_request_hash, now(), 1)
  on conflict (wedding_id, request_hash) do update
  set request_count = case
        when public.public_rsvp_limits.window_started_at < now() - interval '10 minutes' then 1
        else public.public_rsvp_limits.request_count + 1
      end,
      window_started_at = case
        when public.public_rsvp_limits.window_started_at < now() - interval '10 minutes' then now()
        else public.public_rsvp_limits.window_started_at
      end
  returning request_count into v_count;

  if v_count > 5 then
    raise exception 'submission rate limit exceeded' using errcode = 'P0001';
  end if;

  insert into public.guests (
    wedding_id, name_en, max_attendees, invitation_status
  ) values (
    v_wedding_id, v_guest_name,
    case when p_is_attending then p_attendee_count else 1 end,
    'opened'
  ) returning id into v_guest_id;

  insert into public.rsvp_responses (
    wedding_id, guest_id, is_attending, attendee_count
  ) values (
    v_wedding_id, v_guest_id, p_is_attending, p_attendee_count
  );

  return query select v_wedding_id, v_guest_name;
end;
$$;

revoke all on function public.submit_public_rsvp(text, text, boolean, integer, text)
  from public;
grant execute on function public.submit_public_rsvp(text, text, boolean, integer, text)
  to anon, authenticated;
