create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  wedding_id uuid references public.weddings (id) on delete set null,
  subject text not null check (char_length(btrim(subject)) between 3 and 160),
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_tickets_creator_idx
  on public.support_tickets (created_by, updated_at desc);
create index if not exists support_tickets_status_idx
  on public.support_tickets (status, updated_at desc);

create table if not exists public.support_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  message text not null check (char_length(btrim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create index if not exists support_ticket_messages_thread_idx
  on public.support_ticket_messages (ticket_id, created_at);

drop trigger if exists set_updated_at on public.support_tickets;
create trigger set_updated_at before update on public.support_tickets
  for each row execute function public.set_updated_at();

alter table public.support_tickets enable row level security;
alter table public.support_ticket_messages enable row level security;

drop policy if exists support_tickets_read on public.support_tickets;
create policy support_tickets_read on public.support_tickets
  for select to authenticated
  using (created_by = (select auth.uid()) or public.is_platform_admin());

drop policy if exists support_ticket_messages_read on public.support_ticket_messages;
create policy support_ticket_messages_read on public.support_ticket_messages
  for select to authenticated
  using (
    exists (
      select 1
      from public.support_tickets ticket
      where ticket.id = ticket_id
        and (ticket.created_by = (select auth.uid()) or public.is_platform_admin())
    )
  );

drop policy if exists support_ticket_messages_reply on public.support_ticket_messages;
create policy support_ticket_messages_reply on public.support_ticket_messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.support_tickets ticket
      where ticket.id = ticket_id
        and (
          public.is_platform_admin()
          or (
            ticket.created_by = (select auth.uid())
            and ticket.status <> 'resolved'
          )
        )
    )
  );

create or replace function public.create_support_ticket(
  p_subject text,
  p_message text,
  p_wedding_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_ticket_id uuid;
  v_actor uuid := auth.uid();
begin
  if v_actor is null or not exists (
    select 1 from public.profiles
    where id = v_actor and account_status = 'active'
  ) then
    raise exception 'active account required' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_subject, ''))) not between 3 and 160
    or char_length(btrim(coalesce(p_message, ''))) not between 1 and 5000 then
    raise exception 'invalid support request' using errcode = '22023';
  end if;
  if p_wedding_id is not null and not public.can_read_wedding(p_wedding_id) then
    raise exception 'wedding access denied' using errcode = '42501';
  end if;

  insert into public.support_tickets (created_by, wedding_id, subject)
  values (v_actor, p_wedding_id, btrim(p_subject))
  returning id into v_ticket_id;
  insert into public.support_ticket_messages (ticket_id, author_id, message)
  values (v_ticket_id, v_actor, btrim(p_message));
  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id)
  values (v_actor, p_wedding_id, 'support.ticket_created', 'support_ticket', v_ticket_id::text);
  return v_ticket_id;
end;
$$;

create or replace function public.admin_update_support_ticket(
  p_ticket_id uuid,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_rows integer;
begin
  if not public.is_platform_admin() then
    raise exception 'platform administrator access required' using errcode = '42501';
  end if;
  if p_ticket_id is null
    or p_status is null
    or p_status not in ('open', 'in_progress', 'resolved') then
    raise exception 'invalid support ticket status' using errcode = '22023';
  end if;

  update public.support_tickets
  set status = p_status
  where id = p_ticket_id;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'support ticket unavailable' using errcode = 'P0002';
  end if;

  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id, details)
  select auth.uid(), wedding_id, 'support.ticket_status_changed', 'support_ticket',
         p_ticket_id::text, jsonb_build_object('status', p_status)
  from public.support_tickets
  where id = p_ticket_id;
  return true;
end;
$$;

revoke all on public.support_tickets, public.support_ticket_messages from anon, authenticated;
grant select on public.support_tickets, public.support_ticket_messages to authenticated;
grant insert on public.support_ticket_messages to authenticated;
revoke all on function public.create_support_ticket(text, text, uuid) from public, anon;
revoke all on function public.admin_update_support_ticket(uuid, text) from public, anon;
grant execute on function public.create_support_ticket(text, text, uuid) to authenticated;
grant execute on function public.admin_update_support_ticket(uuid, text) to authenticated;
