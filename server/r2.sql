-- Files may only be filed under the person who added them, in either store.
alter table public.clips add constraint clip_files_own check (
  (split_part(video_path,'/',1) = created_by::text or video_path like 'r2/' || created_by::text || '/%') and
  (split_part(poster_path,'/',1) = created_by::text or poster_path like 'r2/' || created_by::text || '/%'));
alter table public.notes add constraint note_file_own check (
  audio_path is null or split_part(audio_path,'/',1) = created_by::text or audio_path like 'r2/' || created_by::text || '/%');

-- Weekly backup of names, dates and stories to R2. The key is made here and never leaves the database.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.backup_key (key text not null default (gen_random_uuid()::text || gen_random_uuid()::text));
alter table private.backup_key enable row level security;
insert into private.backup_key default values;
create function public.backup_key_ok(p_key text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from private.backup_key where key = p_key) $$;
revoke execute on function public.backup_key_ok(text) from public, anon, authenticated;
grant execute on function public.backup_key_ok(text) to service_role;
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('kbtv-weekly-backup', '17 9 * * 0', $$
  select net.http_post(url := 'https://jtyihonsebfxtsesayir.supabase.co/functions/v1/media',
    body := jsonb_build_object('action','backup','key',(select key from private.backup_key limit 1)), timeout_milliseconds := 60000) $$);
