update public.subscription_plans
set entitlements = jsonb_set(
  entitlements,
  '{templates}',
  '["everlasting-ivory","rose-atelier"]'::jsonb,
  true
)
where slug = 'essential';

update public.subscription_plans
set entitlements = jsonb_set(
  entitlements,
  '{templates}',
  '["everlasting-ivory","garden-of-dreams","rose-atelier","myanmar-heritage"]'::jsonb,
  true
)
where slug = 'premium';

update public.subscription_plans
set entitlements = jsonb_set(
  entitlements,
  '{templates}',
  '["everlasting-ivory","garden-of-dreams","champagne-cinema","rose-atelier","moonlit-nocturne","myanmar-heritage"]'::jsonb,
  true
)
where slug = 'signature';

create or replace function public.select_wedding_template(
  p_wedding_id uuid,
  p_template_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_template_slug text;
  v_entitled boolean;
begin
  if not public.can_edit_wedding(p_wedding_id) then
    raise exception 'wedding access denied' using errcode = '42501';
  end if;

  select slug into v_template_slug
  from public.templates
  where id = p_template_id and is_active and is_public;
  if v_template_slug is null then
    raise exception 'template is unavailable' using errcode = 'P0002';
  end if;

  select coalesce((plan.entitlements -> 'templates') @> jsonb_build_array(v_template_slug), false)
  into v_entitled
  from public.subscriptions subscription
  join public.subscription_plans plan on plan.id = subscription.plan_id
  where subscription.wedding_id = p_wedding_id
    and subscription.status in ('manual', 'active', 'trialing')
    and plan.is_active;
  if not coalesce(v_entitled, false) then
    raise exception 'template entitlement is not available' using errcode = 'P0001';
  end if;

  update public.weddings
  set template_id = p_template_id
  where id = p_wedding_id;

  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id)
  values (auth.uid(), p_wedding_id, 'wedding.template_selected', 'template', p_template_id::text);
  return true;
end;
$$;

revoke all on function public.select_wedding_template(uuid, uuid) from public, anon;
grant execute on function public.select_wedding_template(uuid, uuid) to authenticated;
