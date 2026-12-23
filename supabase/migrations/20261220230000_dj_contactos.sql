-- Teléfonos que dejan los DJs en /para-djs (20 dic 2026). Solo los admins leen;
-- cualquiera puede dejar el suyo (con consentimiento obligatorio).
create table if not exists public.dj_contactos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 80),
  telefono text not null check (telefono ~ '^\+?[0-9]{9,15}$'),
  ciudad text not null check (ciudad in ('Madrid', 'Barcelona', 'Otra')),
  consentimiento boolean not null check (consentimiento),
  origen text check (origen is null or char_length(origen) <= 300),
  atendido_at timestamptz
);

alter table public.dj_contactos enable row level security;

revoke all on public.dj_contactos from anon, authenticated;
grant insert on public.dj_contactos to anon, authenticated;
grant select, update on public.dj_contactos to authenticated;

create policy dj_contactos_insert on public.dj_contactos
  for insert to anon, authenticated with check (true);
create policy dj_contactos_select_admin on public.dj_contactos
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy dj_contactos_update_admin on public.dj_contactos
  for update to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
