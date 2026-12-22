-- London trip guide. One row per person and place: 1 = like, -1 = not for me, 0 = cleared.
create table if not exists public.london_votes (profile text not null check (profile in ('paco','marga')), place_id text not null, vote smallint not null default 0 check (vote in (-1,0,1)), updated_at timestamptz not null default now(), primary key (profile, place_id));
alter table public.london_votes enable row level security;
drop policy if exists "anon read" on public.london_votes; create policy "anon read" on public.london_votes for select to anon using (true);
drop policy if exists "anon insert" on public.london_votes; create policy "anon insert" on public.london_votes for insert to anon with check (true);
drop policy if exists "anon update" on public.london_votes; create policy "anon update" on public.london_votes for update to anon using (true) with check (true);
grant select, insert, update on public.london_votes to anon;

-- Listening progress per person (which stories and places were heard), synced across devices.
create table if not exists public.london_state (profile text primary key check (profile in ('paco','marga')), state jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.london_state enable row level security;
drop policy if exists "anon read" on public.london_state; create policy "anon read" on public.london_state for select to anon using (true);
drop policy if exists "anon insert" on public.london_state; create policy "anon insert" on public.london_state for insert to anon with check (true);
drop policy if exists "anon update" on public.london_state; create policy "anon update" on public.london_state for update to anon using (true) with check (true);
grant select, insert, update on public.london_state to anon;

-- Paco's two known favourites start as liked.
insert into public.london_votes (profile, place_id, vote) values ('paco','churchill-arms',1), ('paco','foyles',1) on conflict do nothing;
