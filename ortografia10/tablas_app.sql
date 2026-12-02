-- Tablas de la sección «App» de Ortografía 10 (ortografia10/app/).
-- Ejecutar con la Management API y $SUPABASE_ACCESS_TOKEN (ver CLAUDE.md).
create table if not exists public.ortografia10_usuarios (
  id text primary key,                 -- id aleatorio corto
  created_at timestamptz not null default now(),
  nombre text not null,                -- Paco, Juan…
  avatar text                          -- emoji
);
create table if not exists public.ortografia10_app_respuestas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  usuario text not null,               -- ortografia10_usuarios.id
  area text not null,                  -- categoría de nota.js (ACE, DIA, POR, BV…)
  ficha text,                          -- competencia de Orto (BV.MB, ACE.ESDRUJULA…)
  formato text,                        -- elige, bienmal, hueco…
  acierto boolean not null,
  modo text not null                   -- practica | reto
);
create table if not exists public.ortografia10_app_retos (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  usuario text not null,
  fecha date not null,                 -- día del reto
  puntos int not null,
  aciertos int not null,
  total int not null,
  segundos int not null
);
create index if not exists ortografia10_app_respuestas_usuario on public.ortografia10_app_respuestas (usuario, created_at);
create index if not exists ortografia10_app_retos_fecha on public.ortografia10_app_retos (fecha);
alter table public.ortografia10_usuarios enable row level security;
alter table public.ortografia10_app_respuestas enable row level security;
alter table public.ortografia10_app_retos enable row level security;
drop policy if exists "allow anon read" on public.ortografia10_usuarios;
drop policy if exists "allow anon insert" on public.ortografia10_usuarios;
drop policy if exists "allow anon read" on public.ortografia10_app_respuestas;
drop policy if exists "allow anon insert" on public.ortografia10_app_respuestas;
drop policy if exists "allow anon read" on public.ortografia10_app_retos;
drop policy if exists "allow anon insert" on public.ortografia10_app_retos;
create policy "allow anon read" on public.ortografia10_usuarios for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_usuarios for insert to anon with check (true);
create policy "allow anon read" on public.ortografia10_app_respuestas for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_app_respuestas for insert to anon with check (true);
create policy "allow anon read" on public.ortografia10_app_retos for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_app_retos for insert to anon with check (true);
