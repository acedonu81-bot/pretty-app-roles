-- 11 dic 2026: el profesional marca en Ajustes si se desplaza fuera de su
-- comunidad; el reparto de solicitudes de particulares lo incluye aunque esté lejos.
alter table public.profiles add column if not exists viaja_fuera boolean not null default false;
grant select (viaja_fuera), update (viaja_fuera) on public.profiles to authenticated;
grant select (viaja_fuera) on public.profiles to anon;
