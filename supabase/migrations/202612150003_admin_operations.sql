create or replace function public.admin_set_account_status(
  p_profile_id uuid,
  p_account_status text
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
  if p_profile_id is null
    or p_profile_id = auth.uid()
    or p_account_status not in ('active', 'suspended') then
    raise exception 'invalid account status change' using errcode = '22023';
  end if;

  update public.profiles
  set account_status = p_account_status
  where id = p_profile_id
    and not is_platform_admin;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'customer account is unavailable or is an administrator' using errcode = 'P0002';
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'account.status_changed',
    'profile',
    p_profile_id::text,
    jsonb_build_object('account_status', p_account_status)
  );
  return true;
end;
$$;

create or replace function public.admin_set_template_visibility(
  p_template_id uuid,
  p_is_active boolean,
  p_is_public boolean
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
  if p_template_id is null or p_is_active is null or p_is_public is null then
    raise exception 'invalid template visibility change' using errcode = '22023';
  end if;
  if (not p_is_active or not p_is_public) and exists (
    select 1
    from public.weddings
    where template_id = p_template_id and status = 'published'
  ) then
    raise exception 'template is assigned to a published wedding' using errcode = 'P0001';
  end if;

  update public.templates
  set is_active = p_is_active, is_public = p_is_public
  where id = p_template_id;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'template is unavailable' using errcode = 'P0002';
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'template.visibility_changed',
    'template',
    p_template_id::text,
    jsonb_build_object('is_active', p_is_active, 'is_public', p_is_public)
  );
  return true;
end;
$$;

revoke all on function public.admin_set_account_status(uuid, text) from public, anon;
revoke all on function public.admin_set_template_visibility(uuid, boolean, boolean) from public, anon;
grant execute on function public.admin_set_account_status(uuid, text) to authenticated;
grant execute on function public.admin_set_template_visibility(uuid, boolean, boolean) to authenticated;
