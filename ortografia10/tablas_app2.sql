-- Tablas de «App 2» de Ortografía 10 (ortografia10/app2/): duelos por enlace,
-- partidas de cada duelo y perfil para la escalera de rankings.
-- Ejecutar con la Management API y $SUPABASE_ACCESS_TOKEN (ver CLAUDE.md).
create table if not exists public.ortografia10_duelos (
  id text primary key,                 -- código corto del enlace (?d=...)
  created_at timestamptz not null default now(),
  semilla text not null,               -- preguntas: "reto:AAAA-MM-DD" o semilla aleatoria
  nivel text not null default 'normal',-- facil | normal | dificil
  retador text not null,               -- ortografia10_usuarios.id
  retador_nombre text not null,
  retado text,                         -- id del retado si ya es usuario (si no, null)
  retado_nombre text,                  -- «Lucía», «papá»… (null = duelo de grupo)
  tipo text not null default 'amigo',  -- amigo | familia | profe | grupo | rival
  padre text                           -- duelo del que es revancha / reenvío
);
create table if not exists public.ortografia10_duelo_partidas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  duelo text not null,                 -- ortografia10_duelos.id
  usuario text not null,
  nombre text not null,
  aciertos int not null,
  total int not null,
  segundos int not null,
  puntos int not null,
  hist text not null                   -- «1101111011»: acierto por pregunta
);
create table if not exists public.ortografia10_perfiles (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  usuario text not null,               -- cuenta el último perfil de cada usuario
  municipio text,
  colegio text,
  clase text
);
create index if not exists ortografia10_duelo_partidas_duelo on public.ortografia10_duelo_partidas (duelo);
create index if not exists ortografia10_perfiles_usuario on public.ortografia10_perfiles (usuario, created_at);
alter table public.ortografia10_duelos enable row level security;
alter table public.ortografia10_duelo_partidas enable row level security;
alter table public.ortografia10_perfiles enable row level security;
drop policy if exists "allow anon read" on public.ortografia10_duelos;
drop policy if exists "allow anon insert" on public.ortografia10_duelos;
drop policy if exists "allow anon read" on public.ortografia10_duelo_partidas;
drop policy if exists "allow anon insert" on public.ortografia10_duelo_partidas;
drop policy if exists "allow anon read" on public.ortografia10_perfiles;
drop policy if exists "allow anon insert" on public.ortografia10_perfiles;
create policy "allow anon read" on public.ortografia10_duelos for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_duelos for insert to anon with check (true);
create policy "allow anon read" on public.ortografia10_duelo_partidas for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_duelo_partidas for insert to anon with check (true);
create policy "allow anon read" on public.ortografia10_perfiles for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_perfiles for insert to anon with check (true);
