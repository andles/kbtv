-- Run once in the Supabase SQL editor. Then add yourself as the first keeper (last line).
create type public.member_role as enum ('keeper','family');

create table public.invites (
  email text primary key check (email = lower(email)),
  role public.member_role not null default 'family',
  invited_by uuid default auth.uid(), created_at timestamptz not null default now());
create table public.members (
  user_id uuid primary key references auth.users on delete cascade,
  email text not null, name text not null, avatar_url text,
  role public.member_role not null default 'family', created_at timestamptz not null default now());
create table public.clips (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 140), tape text not null default '',
  duration numeric not null default 0, status text not null default 'hidden' check (status in ('shared','hidden')),
  video_path text not null, poster_path text not null,
  created_by uuid not null default auth.uid() references public.members, created_at timestamptz not null default now());
create table public.details (
  id uuid primary key default gen_random_uuid(), clip_id uuid not null references public.clips on delete cascade,
  kind text not null check (kind in ('who','where','when')), value text not null check (length(value) between 1 and 120),
  confirmed boolean not null default false,
  created_by uuid not null default auth.uid() references public.members, created_at timestamptz not null default now());
create unique index details_once on public.details (clip_id, kind, lower(value));
create table public.detail_votes (
  detail_id uuid references public.details on delete cascade, user_id uuid default auth.uid() references public.members on delete cascade,
  primary key (detail_id, user_id));
create table public.notes (
  id uuid primary key default gen_random_uuid(), clip_id uuid not null references public.clips on delete cascade,
  at_seconds numeric, body text not null default '' check (length(body) <= 4000), audio_path text,
  created_by uuid not null default auth.uid() references public.members, created_at timestamptz not null default now(),
  check (body <> '' or audio_path is not null));
create index on public.notes (clip_id);

create function public.is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where user_id = (select auth.uid())) $$;
create function public.is_keeper() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where user_id = (select auth.uid()) and role = 'keeper') $$;

-- Called after every sign-in. Only a confirmed address on the invite list becomes a member.
create function public.join_archive() returns public.members language plpgsql security definer set search_path = '' as $$
declare u auth.users; i public.invites; m public.members;
begin
  select * into m from public.members where user_id = auth.uid();
  if found then return m; end if;
  select * into u from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if not found then return null; end if;
  select * into i from public.invites where email = lower(u.email);
  if not found then return null; end if;
  insert into public.members (user_id, email, name, avatar_url, role)
  values (u.id, lower(u.email), coalesce(nullif(u.raw_user_meta_data->>'full_name',''), split_part(u.email,'@',1)), u.raw_user_meta_data->>'avatar_url', i.role)
  returning * into m;
  delete from public.invites where email = i.email;
  return m;
end $$;

-- Adds an answer and the person's vote. If someone already gave that answer, it only adds the vote.
create function public.suggest_detail(p_clip uuid, p_kind text, p_value text) returns void language plpgsql security invoker set search_path = '' as $$
declare d uuid;
begin
  insert into public.details (clip_id, kind, value) values (p_clip, p_kind, trim(p_value)) on conflict do nothing;
  select id into d from public.details where clip_id = p_clip and kind = p_kind and lower(value) = lower(trim(p_value));
  insert into public.detail_votes (detail_id) values (d) on conflict do nothing;
end $$;

alter table public.invites enable row level security; alter table public.members enable row level security;
alter table public.clips enable row level security; alter table public.details enable row level security;
alter table public.detail_votes enable row level security; alter table public.notes enable row level security;

create policy "keepers manage invites" on public.invites for all to authenticated using (public.is_keeper()) with check (public.is_keeper());
create policy "members see members" on public.members for select to authenticated using (public.is_member());
create policy "see shared, own, or all as keeper" on public.clips for select to authenticated
  using (public.is_member() and (status = 'shared' or created_by = (select auth.uid()) or public.is_keeper()));
create policy "members upload" on public.clips for insert to authenticated with check (public.is_member() and created_by = (select auth.uid()));
create policy "owner or keeper edits" on public.clips for update to authenticated
  using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid()))) with check (public.is_keeper() or created_by = (select auth.uid()));
create policy "owner or keeper deletes" on public.clips for delete to authenticated using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid())));

-- "exists (select from clips)" is itself filtered by the clip rules, so hidden clips hide their details and notes.
create policy "see details" on public.details for select to authenticated using (exists (select 1 from public.clips c where c.id = clip_id));
create policy "add details" on public.details for insert to authenticated
  with check (created_by = (select auth.uid()) and not confirmed and exists (select 1 from public.clips c where c.id = clip_id));
create policy "keepers confirm" on public.details for update to authenticated using (public.is_keeper()) with check (public.is_keeper());
create policy "remove details" on public.details for delete to authenticated using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid())));
create policy "see votes" on public.detail_votes for select to authenticated using (exists (select 1 from public.details d where d.id = detail_id));
create policy "cast own vote" on public.detail_votes for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.details d where d.id = detail_id));
create policy "withdraw own vote" on public.detail_votes for delete to authenticated using (user_id = (select auth.uid()));
create policy "see notes" on public.notes for select to authenticated using (exists (select 1 from public.clips c where c.id = clip_id));
create policy "add notes" on public.notes for insert to authenticated with check (created_by = (select auth.uid()) and exists (select 1 from public.clips c where c.id = clip_id));
create policy "remove notes" on public.notes for delete to authenticated using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid())));

grant select, insert, update, delete on public.invites, public.clips, public.details, public.detail_votes, public.notes to authenticated;
grant select on public.members to authenticated;
revoke all on public.invites, public.members, public.clips, public.details, public.detail_votes, public.notes from anon;
revoke execute on function public.join_archive(), public.suggest_detail(uuid,text,text), public.is_member(), public.is_keeper() from public, anon;
grant execute on function public.join_archive(), public.suggest_detail(uuid,text,text), public.is_member(), public.is_keeper() to authenticated;

-- Files: a private bucket. Each person uploads only into a folder named with their own id.
insert into storage.buckets (id, name, public) values ('clips', 'clips', false);
create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'clips' and public.is_member() and split_part(name, '/', 1) = (select auth.uid())::text);
create policy "read files of visible clips" on storage.objects for select to authenticated
  using (bucket_id = 'clips' and public.is_member() and (public.is_keeper() or split_part(name, '/', 1) = (select auth.uid())::text
    or exists (select 1 from public.clips c where name in (c.video_path, c.poster_path)) or exists (select 1 from public.notes n where n.audio_path = name)));
create policy "delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'clips' and (public.is_keeper() or (public.is_member() and split_part(name, '/', 1) = (select auth.uid())::text)));

-- insert into public.invites (email, role) values ('you@example.com', 'keeper');
