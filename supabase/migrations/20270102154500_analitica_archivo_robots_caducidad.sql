-- El archivo de robots nunca lleva cuenta de usuario y caduca a los 12 meses, como las visitas.
alter table public.analytics_events_robots
  add constraint analytics_events_robots_sin_usuario check (user_id is null);

create or replace function public.purgar_analytics_antiguos()
returns void
language sql
security definer
set search_path to 'public'
as $$
  delete from public.analytics_events where created_at < now() - interval '12 months';
  delete from public.analytics_events_robots where created_at < now() - interval '12 months';
$$;
