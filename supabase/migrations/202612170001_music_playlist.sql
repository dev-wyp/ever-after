drop index if exists public.wedding_media_one_music_track_idx;

create or replace function public.enforce_wedding_music_track_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  track_count integer;
begin
  if new.section_key = 'music' and new.media_type = 'audio' then
    perform pg_advisory_xact_lock(hashtext(new.wedding_id::text));

    select count(*)
      into track_count
      from public.wedding_media
      where wedding_id = new.wedding_id
        and section_key = 'music'
        and media_type = 'audio';

    if track_count >= 6 then
      raise exception 'A wedding can have up to six music tracks.'
        using errcode = '23514';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists wedding_media_music_track_limit
  on public.wedding_media;

create trigger wedding_media_music_track_limit
before insert on public.wedding_media
for each row
execute function public.enforce_wedding_music_track_limit();

revoke all on function public.enforce_wedding_music_track_limit() from public;
