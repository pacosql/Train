-- Sección «Redes sociales» (redes/): registro de acciones de Paco sobre las sugerencias.
-- Manda la última de cada clase. Ver redes/estado.js.
create table if not exists public.ortografia10_redes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  dispositivo text not null,
  pieza text not null,          -- id de la sugerencia (instagram/*.js)
  accion text not null,         -- gusta, descarta, publica, subido, texto, nota
  destino text,                 -- red y formato: "ig:reel", "li:doc"…
  valor text                    -- "1" / "0", o el texto
);
alter table public.ortografia10_redes enable row level security;
drop policy if exists "allow anon read" on public.ortografia10_redes;
drop policy if exists "allow anon insert" on public.ortografia10_redes;
create policy "allow anon read" on public.ortografia10_redes for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_redes for insert to anon with check (true);
