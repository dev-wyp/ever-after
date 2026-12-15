create or replace function public.admin_update_manual_subscription(
  p_subscription_id uuid,
  p_plan_id uuid,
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
  if p_subscription_id is null
    or p_plan_id is null
    or p_status is null
    or p_status not in ('manual', 'active', 'trialing', 'past_due', 'cancelled') then
    raise exception 'invalid manual subscription update' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.subscription_plans
    where id = p_plan_id and is_active
  ) then
    raise exception 'subscription plan is unavailable' using errcode = 'P0002';
  end if;

  update public.subscriptions
  set plan_id = p_plan_id, status = p_status
  where id = p_subscription_id and provider = 'manual';
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'manual subscription is unavailable' using errcode = 'P0002';
  end if;

  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id, details)
  select auth.uid(), wedding_id, 'subscription.manual_entitlement_changed',
         'subscription', p_subscription_id::text,
         jsonb_build_object('plan_id', p_plan_id, 'status', p_status)
  from public.subscriptions
  where id = p_subscription_id;
  return true;
end;
$$;

revoke all on function public.admin_update_manual_subscription(uuid, uuid, text)
  from public, anon;
grant execute on function public.admin_update_manual_subscription(uuid, uuid, text)
  to authenticated;
