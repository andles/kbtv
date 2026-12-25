-- Who can join: anyone who signs in, or only invited addresses. Keepers switch it on the Family page.
create table public.settings (id boolean primary key default true check (id), open_join boolean not null default false);
insert into public.settings default values;
alter table public.settings enable row level security;
create policy "members see settings" on public.settings for select to authenticated using (public.is_member());
create policy "keepers change settings" on public.settings for update to authenticated using (public.is_keeper()) with check (public.is_keeper());
revoke all on public.settings from anon, authenticated;
grant select, update (open_join) on public.settings to authenticated;
grant select on public.settings to service_role;

-- Keepers can remove someone. What that person added stays, and they can be let back in.
alter table public.members add column blocked boolean not null default false;
revoke insert, update, delete on public.members from authenticated;
grant update (blocked) on public.members to authenticated;
create policy "keepers remove others" on public.members for update to authenticated
  using (public.is_keeper() and user_id <> (select auth.uid())) with check (public.is_keeper() and user_id <> (select auth.uid()));
create or replace function public.is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where user_id = (select auth.uid()) and not blocked) $$;
create or replace function public.is_keeper() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.members where user_id = (select auth.uid()) and role = 'keeper' and not blocked) $$;

create or replace function public.join_archive() returns public.members language plpgsql security definer set search_path = '' as $$
declare u auth.users; i public.invites; m public.members;
begin
  select * into m from public.members where user_id = auth.uid();
  if found then if m.blocked then return null; end if; return m; end if;
  select * into u from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if not found then return null; end if;
  select * into i from public.invites where email = lower(u.email);
  if not found and not (select open_join from public.settings) then return null; end if;
  insert into public.members (user_id, email, name, avatar_url, role)
  values (u.id, lower(u.email), coalesce(nullif(u.raw_user_meta_data->>'full_name',''), split_part(u.email,'@',1)), u.raw_user_meta_data->>'avatar_url', coalesce(i.role, 'family'))
  returning * into m;
  delete from public.invites where email = lower(u.email);
  return m;
end $$;
