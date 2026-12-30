-- Tiempo de lectura por artículo para el panel de admin (30 dic 2026).
-- Lee los eventos «tiempo_blog <segundos> <% bajado>» (src/lib/tiempoBlog.ts).
create or replace function public.panel_blog_tiempo(p_dias integer default 7)
returns table (articulo text, lecturas bigint, mediana_seg integer, pct_mitad integer)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.es_admin() then
    raise exception 'No autorizado';
  end if;
  return query
  with propias as (
    select distinct e.session_id from public.analytics_events e
    where e.created_at >= now() - make_interval(days => p_dias)
      and e.user_id is not null and public.es_trafico_propio(e.user_id)
  ), s as (
    select e.path, e.session_id,
      sum(split_part(e.detalle, ' ', 2)::int) as seg,
      max(split_part(e.detalle, ' ', 3)::int) as bajado
    from public.analytics_events e
    where e.event_name = 'cta_click'
      and e.detalle ~ '^tiempo_blog [0-9]{1,4} [0-9]{1,3}$'
      and e.created_at >= now() - make_interval(days => p_dias)
      and e.session_id not in (select p.session_id from propias p where p.session_id is not null)
    group by e.path, e.session_id
  )
  select s.path::text, count(*),
    round(percentile_cont(0.5) within group (order by s.seg))::int,
    round(100.0 * avg((s.bajado >= 50)::int))::int
  from s group by s.path order by count(*) desc limit 100;
end;
$$;

revoke execute on function public.panel_blog_tiempo(integer) from public, anon;
grant execute on function public.panel_blog_tiempo(integer) to authenticated;
