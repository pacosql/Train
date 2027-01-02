-- Atlanta: viaje de verano 2027 (Atlanta y subida por la costa este).
-- Todo con prefijo atlanta_. La app (anon key) lee todo menos el audio de las
-- notas, añade amigos y notas, y marca reservas. La rutina (RUTINA.md) escribe
-- el resto con la Management API.
create table if not exists public.atlanta_etapas (
  id bigint generated always as identity primary key,
  orden int not null,
  ciudad text not null,
  desde date, hasta date,
  resumen text,               -- qué se hace ahí, en una o dos frases
  como_llegar text            -- cómo se llega desde la etapa anterior
);
create table if not exists public.atlanta_reservas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  orden int not null default 100,
  prioridad text not null default 'luego',   -- ya, pronto, luego
  ciudad text,
  titulo text not null,
  cuando text,                -- cuándo conviene reservarlo
  detalle text,
  url text,
  hecho boolean not null default false,
  hecho_at timestamptz
);
create table if not exists public.atlanta_amigos (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  nombre text not null,
  ciudad text,
  contacto text,
  notas text,
  estado text not null default 'pendiente',  -- pendiente, escrito, confirmado
  borrado boolean not null default false
);
create table if not exists public.atlanta_notas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  texto text,
  audio text,                 -- grabación en data URL; la anon key no puede leerla
  audio_seg int,
  transcripcion text,         -- la pone tools/notas.py
  estado text not null default 'nueva',      -- nueva, hecha
  respuesta text,             -- qué se ha hecho con la nota
  atendida_at timestamptz
);
create table if not exists public.atlanta_consejos (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ciudad text,
  tipo text,                  -- ver, comer, niñas, práctico, ruta...
  titulo text not null,
  texto text,
  url text,
  nota_id bigint              -- nota de la que sale
);
alter table public.atlanta_etapas enable row level security;
alter table public.atlanta_reservas enable row level security;
alter table public.atlanta_amigos enable row level security;
alter table public.atlanta_notas enable row level security;
alter table public.atlanta_consejos enable row level security;
do $$ declare t text; begin
  foreach t in array array['etapas','reservas','amigos','notas','consejos'] loop
    execute format('drop policy if exists "allow anon read" on public.atlanta_%s', t);
    execute format('create policy "allow anon read" on public.atlanta_%s for select to anon using (true)', t);
  end loop;
end $$;
drop policy if exists "allow anon insert" on public.atlanta_amigos;
drop policy if exists "allow anon update" on public.atlanta_amigos;
drop policy if exists "allow anon update" on public.atlanta_reservas;
drop policy if exists "allow anon insert" on public.atlanta_notas;
create policy "allow anon insert" on public.atlanta_amigos for insert to anon with check (true);
create policy "allow anon update" on public.atlanta_amigos for update to anon using (true) with check (true);
create policy "allow anon update" on public.atlanta_reservas for update to anon using (true) with check (true);
create policy "allow anon insert" on public.atlanta_notas for insert to anon with check (estado = 'nueva' and respuesta is null and transcripcion is null);
-- El audio se puede enviar pero no leer con la anon key.
revoke select on public.atlanta_notas from anon;
grant select (id, created_at, texto, audio_seg, transcripcion, estado, respuesta) on public.atlanta_notas to anon;
-- En reservas la app solo cambia «hecho».
revoke update on public.atlanta_reservas from anon;
grant update (hecho, hecho_at) on public.atlanta_reservas to anon;
