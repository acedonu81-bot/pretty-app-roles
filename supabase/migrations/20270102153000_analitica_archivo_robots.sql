-- 1 ene 2027: visitas de robots sacadas de analytics_events. Se archivan, no se borran:
-- para devolver una, insert into analytics_events select (sin archivado_at ni motivo).
create table if not exists public.analytics_events_robots (
  like public.analytics_events including defaults
);
alter table public.analytics_events_robots
  add column if not exists motivo text,
  add column if not exists archivado_at timestamptz not null default now();
create unique index if not exists analytics_events_robots_id_idx on public.analytics_events_robots (id);
alter table public.analytics_events_robots enable row level security;
revoke all on public.analytics_events_robots from public, anon, authenticated;
-- Sin policies a propósito: solo se consulta desde el servidor.
