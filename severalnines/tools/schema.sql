create table if not exists public.severalnines_state (profile text primary key, state jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.severalnines_state enable row level security;
create table if not exists public.severalnines_answers (id bigserial primary key, profile text not null, qid text not null, area text, correct boolean not null, chosen text, mode text, created_at timestamptz not null default now());
alter table public.severalnines_answers enable row level security;
drop policy if exists "anon read" on public.severalnines_state; create policy "anon read" on public.severalnines_state for select to anon using (true);
drop policy if exists "anon insert" on public.severalnines_state; create policy "anon insert" on public.severalnines_state for insert to anon with check (true);
drop policy if exists "anon update" on public.severalnines_state; create policy "anon update" on public.severalnines_state for update to anon using (true) with check (true);
drop policy if exists "anon read" on public.severalnines_answers; create policy "anon read" on public.severalnines_answers for select to anon using (true);
drop policy if exists "anon insert" on public.severalnines_answers; create policy "anon insert" on public.severalnines_answers for insert to anon with check (true);
grant select, insert, update on public.severalnines_state to anon; grant select, insert on public.severalnines_answers to anon; grant usage on sequence public.severalnines_answers_id_seq to anon;

-- Event log (lesson finished, % heard, listening position). Insert-only, so no device can overwrite another's progress.
create table if not exists public.severalnines_events (id bigserial primary key, profile text not null, kind text not null, ref text, value double precision, data jsonb, created_at timestamptz not null default now());
alter table public.severalnines_events enable row level security;
drop policy if exists "anon read" on public.severalnines_events; create policy "anon read" on public.severalnines_events for select to anon using (true);
drop policy if exists "anon insert" on public.severalnines_events; create policy "anon insert" on public.severalnines_events for insert to anon with check (true);
grant select, insert on public.severalnines_events to anon; grant usage on sequence public.severalnines_events_id_seq to anon;
create index if not exists severalnines_events_profile on public.severalnines_events (profile, created_at);
create index if not exists severalnines_answers_profile on public.severalnines_answers (profile, created_at);
