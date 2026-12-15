alter table public.wedding_media
  drop constraint if exists wedding_media_media_type_check;

alter table public.wedding_media
  add constraint wedding_media_media_type_check
  check (media_type in ('image', 'video', 'audio'));

create unique index if not exists wedding_media_one_music_track_idx
  on public.wedding_media (wedding_id)
  where section_key = 'music' and media_type = 'audio';

update storage.buckets
set allowed_mime_types = array[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'video/mp4',
  'video/webm',
  'audio/mpeg',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/webm'
]
where id = 'wedding-media';
