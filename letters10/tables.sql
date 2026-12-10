-- Letters10: tables (prefix letters10_). Anonymous read and insert, like the other apps on this hosting.
create table if not exists public.letters10_votes (id bigint generated always as identity primary key, device text not null, item text not null, value int not null, created_at timestamptz not null default now());
create table if not exists public.letters10_answers (id bigint generated always as identity primary key, device text not null, username text, type text not null, area text, rule text, ok boolean not null, mode text, created_at timestamptz not null default now());
create table if not exists public.letters10_users (id bigint generated always as identity primary key, name text not null, device text, created_at timestamptz not null default now());
create table if not exists public.letters10_daily (id bigint generated always as identity primary key, username text not null, device text, day date not null, points int not null, right_answers int not null, seconds_left int not null, marks text, created_at timestamptz not null default now());
create table if not exists public.letters10_names (id bigint generated always as identity primary key, name text not null, com_free boolean not null, device text, created_at timestamptz not null default now());
create table if not exists public.letters10_duels (id bigint generated always as identity primary key, code text not null, seed bigint not null, creator text, created_at timestamptz not null default now());
create table if not exists public.letters10_duel_plays (id bigint generated always as identity primary key, code text not null, username text not null, device text, right_answers int not null, seconds int not null, marks text, created_at timestamptz not null default now());
do $$ declare t text; begin
  foreach t in array array['votes','answers','users','daily','names','duels','duel_plays'] loop
    execute format('alter table public.letters10_%s enable row level security', t);
    execute format('drop policy if exists "allow anon read" on public.letters10_%s', t);
    execute format('create policy "allow anon read" on public.letters10_%s for select to anon using (true)', t);
    execute format('drop policy if exists "allow anon insert" on public.letters10_%s', t);
    execute format('create policy "allow anon insert" on public.letters10_%s for insert to anon with check (true)', t);
  end loop; end $$;
create index if not exists letters10_votes_created on public.letters10_votes (created_at desc);
create index if not exists letters10_daily_day on public.letters10_daily (day);
create index if not exists letters10_duels_code on public.letters10_duels (code);
create index if not exists letters10_duel_plays_code on public.letters10_duel_plays (code);
