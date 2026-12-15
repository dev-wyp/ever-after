insert into public.templates (slug, name, description, theme_config)
values
  ('rose-atelier', 'Rose Atelier', 'Soft blush tones, intimate editorial layouts, and romantic serif typography.', '{"palette":"blush","motion":"classic","font":"romantic"}'::jsonb),
  ('moonlit-nocturne', 'Moonlit Nocturne', 'A dramatic evening palette with cinematic transitions and refined contrast.', '{"palette":"midnight","motion":"cinematic","font":"editorial"}'::jsonb),
  ('myanmar-heritage', 'Myanmar Heritage', 'Warm lacquer-inspired colors and graceful movement for a timeless celebration.', '{"palette":"heritage","motion":"organic","font":"romantic"}'::jsonb)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    theme_config = excluded.theme_config,
    updated_at = now();
