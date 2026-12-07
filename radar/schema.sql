-- Radar de negocios: todas las tablas con prefijo radar_
create table if not exists public.radar_criterios (
  id text primary key,
  orden int not null default 0,
  emoji text,
  nombre text not null,
  pregunta text not null,
  descripcion text,
  origen text,
  peso numeric not null default 1,
  created_at timestamptz default now()
);
create table if not exists public.radar_items (
  id bigserial primary key,
  tipo text not null check (tipo in ('existente','propuesta')),
  nombre text not null,
  url text,
  resumen text not null,
  descripcion text,
  sector text,
  pais text,
  inversion_eur integer,
  traccion text,
  modelo_ingresos text,
  tendencia text check (tendencia in ('crece','estable','cae')),
  prediccion text,
  como_para_mi text,
  primer_paso text,
  puntos jsonb not null default '{}'::jsonb,
  notas jsonb not null default '{}'::jsonb,
  etiquetas text[] default '{}',
  fuente text,
  origen text not null default 'inicial',
  created_at timestamptz default now(),
  unique (nombre)
);
create table if not exists public.radar_valoraciones (
  objeto_tipo text not null check (objeto_tipo in ('item','criterio')),
  objeto_id text not null,
  valor smallint not null check (valor in (-1,1)),
  updated_at timestamptz default now(),
  primary key (objeto_tipo, objeto_id)
);
create table if not exists public.radar_feedback (
  id bigserial primary key,
  item_id bigint references public.radar_items(id) on delete set null,
  criterio_id text,
  texto text not null,
  procesado boolean not null default false,
  respuesta text,
  created_at timestamptz default now()
);
create table if not exists public.radar_rutinas (
  id bigserial primary key,
  created_at timestamptz default now(),
  resumen text,
  nuevos int default 0,
  fuentes text[]
);
alter table public.radar_criterios enable row level security;
alter table public.radar_items enable row level security;
alter table public.radar_valoraciones enable row level security;
alter table public.radar_feedback enable row level security;
alter table public.radar_rutinas enable row level security;
drop policy if exists "anon read" on public.radar_criterios;
create policy "anon read" on public.radar_criterios for select to anon using (true);
drop policy if exists "anon read" on public.radar_items;
create policy "anon read" on public.radar_items for select to anon using (true);
drop policy if exists "anon read" on public.radar_rutinas;
create policy "anon read" on public.radar_rutinas for select to anon using (true);
drop policy if exists "anon all" on public.radar_valoraciones;
create policy "anon all" on public.radar_valoraciones for all to anon using (true) with check (true);
drop policy if exists "anon read" on public.radar_feedback;
create policy "anon read" on public.radar_feedback for select to anon using (true);
drop policy if exists "anon insert" on public.radar_feedback;
create policy "anon insert" on public.radar_feedback for insert to anon with check (procesado = false and respuesta is null);
grant select on public.radar_criterios, public.radar_items, public.radar_rutinas, public.radar_feedback to anon;
grant select, insert, update, delete on public.radar_valoraciones to anon;
grant insert on public.radar_feedback to anon;
grant usage on sequence public.radar_feedback_id_seq to anon;
