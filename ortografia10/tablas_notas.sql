-- Notas de voz de Paco sobre cualquier pantalla (recuadro + grabación) y
-- elecciones de las pruebas A/B. Las notas NO se pueden leer con la anon key:
-- solo insertar. La lista de un dispositivo sale de las funciones de abajo
-- (hay que saber su código) y los hilos leen con tools/notas.py.
create table if not exists public.ortografia10_notas (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  dispositivo text not null,
  pagina text not null,                -- dirección completa de la pantalla
  titulo text,                         -- título y pantalla visible
  zona jsonb,                          -- recuadro: x, y, w, h, ancho y alto de pantalla, desplazamiento
  elementos text,                      -- qué había dentro del recuadro (ruta y texto)
  ab boolean not null default false,   -- pide una prueba A/B
  texto text,                          -- nota escrita (opcional)
  audio text,                          -- grabación en data URL (opcional)
  audio_seg int,
  captura text,                        -- captura de la pantalla con el recuadro, JPEG en data URL
  transcripcion text,                  -- la pone tools/notas.py
  estado text not null default 'nueva',-- nueva, vista, hecha
  respuesta text,                      -- qué se hizo con la nota
  atendida_at timestamptz
);
create table if not exists public.ortografia10_ab (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  prueba text not null,
  elegida text not null,
  dispositivo text not null
);
alter table public.ortografia10_notas enable row level security;
alter table public.ortografia10_ab enable row level security;
drop policy if exists "allow anon insert" on public.ortografia10_notas;
drop policy if exists "allow anon read" on public.ortografia10_ab;
drop policy if exists "allow anon insert" on public.ortografia10_ab;
create policy "allow anon insert" on public.ortografia10_notas for insert to anon with check (estado = 'nueva' and respuesta is null and transcripcion is null);
create policy "allow anon read" on public.ortografia10_ab for select to anon using (true);
create policy "allow anon insert" on public.ortografia10_ab for insert to anon with check (true);
create or replace function public.ortografia10_notas_de(disp text)
returns table (id bigint, created_at timestamptz, pagina text, titulo text, ab boolean, texto text, audio_seg int, tiene_audio boolean, transcripcion text, estado text, respuesta text)
language sql security definer set search_path = public as $$
  select id, created_at, pagina, titulo, ab, texto, audio_seg, audio is not null, transcripcion, estado, respuesta
  from public.ortografia10_notas where dispositivo = disp and length(disp) >= 6 order by id desc limit 200;
$$;
create or replace function public.ortografia10_nota_media(disp text, nota bigint)
returns table (audio text, captura text)
language sql security definer set search_path = public as $$
  select audio, captura from public.ortografia10_notas where dispositivo = disp and id = nota;
$$;
grant execute on function public.ortografia10_notas_de(text) to anon;
grant execute on function public.ortografia10_nota_media(text, bigint) to anon;
