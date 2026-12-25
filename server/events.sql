-- Events group clips: "Christmas 1994". A clip can be in one event, and takes the event's date and place unless it has its own.
create table public.events (
  id uuid primary key default gen_random_uuid(), title text not null check (length(title) between 1 and 140),
  held text not null default '' check (length(held) <= 120), place text not null default '' check (length(place) <= 120),
  created_by uuid not null default auth.uid() references public.members, created_at timestamptz not null default now());
alter table public.clips add column event_id uuid references public.events on delete set null;
alter table public.events add column cover_id uuid references public.clips on delete set null;
create index on public.clips (event_id);

alter table public.events enable row level security;
-- An event shows once it holds a clip the person can see, so an event of hidden clips stays hidden too.
create policy "see events with visible clips" on public.events for select to authenticated
  using (public.is_member() and (created_by = (select auth.uid()) or public.is_keeper() or exists (select 1 from public.clips c where c.event_id = events.id)));
create policy "members add events" on public.events for insert to authenticated with check (public.is_member() and created_by = (select auth.uid()));
create policy "owner or keeper edits events" on public.events for update to authenticated
  using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid()))) with check (public.is_keeper() or created_by = (select auth.uid()));
create policy "owner or keeper deletes events" on public.events for delete to authenticated using (public.is_keeper() or (public.is_member() and created_by = (select auth.uid())));
revoke all on public.events from anon;
grant select, insert, update, delete on public.events to authenticated;
grant select on public.events to service_role;
