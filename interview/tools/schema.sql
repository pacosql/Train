-- Interview app schema. All tables use the "interview_" prefix.
-- Personal single-user app: anon can read/write its own tables (RLS on,
-- explicit policies), never other apps' tables.

create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  category text not null default 'General',
  position int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Every edit is a new row: the latest version (max version) is the one
-- Interview mode shows. "Restore" copies an old body into a new version.
create table if not exists public.interview_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.interview_questions(id) on delete cascade,
  version int not null,
  body text not null,
  source text not null default 'manual',   -- manual | claude | restore
  note text,
  created_at timestamptz not null default now(),
  unique (question_id, version)
);

create table if not exists public.interview_recordings (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.interview_questions(id) on delete cascade,
  version_id uuid references public.interview_versions(id) on delete set null,
  path text not null,
  mime text,
  duration_s numeric,
  created_at timestamptz not null default now()
);

-- Feedback stays "pending" until Claude processes it (see RUTINA.md):
-- it writes a new version (source = claude) and marks it done.
create table if not exists public.interview_feedback (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.interview_questions(id) on delete cascade,
  version_id uuid references public.interview_versions(id) on delete set null,
  recording_id uuid references public.interview_recordings(id) on delete set null,
  text text not null,
  status text not null default 'pending',   -- pending | done | dismissed
  reply text,
  result_version_id uuid references public.interview_versions(id) on delete set null,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

do $$
declare t text;
begin
  foreach t in array array['interview_questions','interview_versions','interview_recordings','interview_feedback'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "interview anon all" on public.%I', t);
    execute format('create policy "interview anon all" on public.%I for all to anon using (true) with check (true)', t);
    execute format('grant select, insert, update, delete on public.%I to anon', t);
  end loop;
end $$;

-- Recordings: public-read bucket, anon can upload and delete inside it.
insert into storage.buckets (id, name, public, file_size_limit)
values ('interview', 'interview', true, 26214400)
on conflict (id) do update set public = true, file_size_limit = 26214400;
drop policy if exists "interview anon upload" on storage.objects;
create policy "interview anon upload" on storage.objects for insert to anon
  with check (bucket_id = 'interview');
drop policy if exists "interview anon delete" on storage.objects;
create policy "interview anon delete" on storage.objects for delete to anon
  using (bucket_id = 'interview');
drop policy if exists "interview anon read" on storage.objects;
create policy "interview anon read" on storage.objects for select to anon
  using (bucket_id = 'interview');

-- Google TTS MP3s generated in Builder are stored as recordings too
-- (kind = 'tts'); Interview mode plays the latest one under the answer.
alter table public.interview_recordings add column if not exists kind text not null default 'voice';  -- voice | tts
alter table public.interview_recordings add column if not exists voice text;
