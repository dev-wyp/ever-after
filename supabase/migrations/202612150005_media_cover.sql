create or replace function public.set_wedding_media_cover(
  p_wedding_id uuid,
  p_media_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if not public.can_edit_wedding(p_wedding_id) then
    raise exception 'wedding access denied' using errcode = '42501';
  end if;
  if not exists (
    select 1
    from public.wedding_media
    where id = p_media_id
      and wedding_id = p_wedding_id
      and media_type = 'image'
  ) then
    raise exception 'cover image is unavailable' using errcode = 'P0002';
  end if;

  update public.wedding_media
  set is_cover = false
  where wedding_id = p_wedding_id and is_cover;
  update public.wedding_media
  set is_cover = true
  where id = p_media_id and wedding_id = p_wedding_id;

  insert into public.audit_logs (actor_id, wedding_id, action, target_type, target_id)
  values (auth.uid(), p_wedding_id, 'wedding.cover_image_changed', 'media', p_media_id::text);
  return true;
end;
$$;

revoke all on function public.set_wedding_media_cover(uuid, uuid) from public, anon;
grant execute on function public.set_wedding_media_cover(uuid, uuid) to authenticated;
