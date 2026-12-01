create table if not exists public.shs_marcas (
  proyecto text primary key,
  favorito boolean not null default false,
  nota text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.shs_marcas enable row level security;
drop policy if exists "allow anon read" on public.shs_marcas;
create policy "allow anon read" on public.shs_marcas for select to anon using (true);
drop policy if exists "allow anon insert" on public.shs_marcas;
create policy "allow anon insert" on public.shs_marcas for insert to anon with check (true);
drop policy if exists "allow anon update" on public.shs_marcas;
create policy "allow anon update" on public.shs_marcas for update to anon using (true) with check (true);
