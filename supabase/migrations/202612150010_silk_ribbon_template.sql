insert into public.templates (slug, name, description, theme_config)
values (
  'silk-ribbon',
  'Silk Ribbon',
  'A white invitation with wine-red script, a satin ribbon, and an opening card.',
  '{"palette":"silk","motion":"classic","font":"romantic"}'::jsonb
)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    theme_config = excluded.theme_config,
    is_system = true,
    is_active = true,
    is_public = true,
    updated_at = now();

update public.subscription_plans
set entitlements = jsonb_set(
      entitlements,
      '{templates}',
      coalesce(entitlements -> 'templates', '[]'::jsonb) || '["silk-ribbon"]'::jsonb,
      true
    ),
    updated_at = now()
where slug in ('premium', 'signature')
  and not coalesce(entitlements -> 'templates', '[]'::jsonb) @> '["silk-ribbon"]'::jsonb;
