-- «Solicitudes sin terminar» con la visita de cada una (22 dic 2026): de dónde vino, en qué
-- paso lo dejó y si hay señales de que era un profesional mirando y no un cliente.
-- El borrador no guarda la sesión: se busca la que tocó el formulario en esa misma página
-- justo antes de que se creara. Función nueva: la de antes sigue para el panel ya publicado.
create or replace function public.panel_solicitudes_sin_terminar_visita()
returns table (
  id uuid, updated_at timestamptz, enviado boolean, service text, event_type text, event_date text,
  location text, name text, email text, phone text,
  origen text, entrada text, ads boolean, paso int, senal text
)
language plpgsql stable security definer set search_path to 'public' as $$
#variable_conflict use_column
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return query
  select b.id, b.updated_at, b.enviado, b.service, b.event_type, b.event_date, b.location, b.name, b.email, b.phone,
    coalesce(v.referrer, b.origen), v.path, coalesce(r.ads, false), r.paso,
    case
      when r.para_djs then 'para_djs'
      when r.ofrece then 'ofrece'
      when coalesce(v.referrer, b.origen) ~* '(^|\.)hispasonic\.com$' then 'foro'
    end
  from solicitudes_borrador b
  left join lateral (
    select a.session_id from analytics_events a
    where a.event_name = 'cta_click' and a.detalle like 'formulario campo=%' and a.path = b.path
      and a.created_at between b.created_at - interval '60 seconds' and b.created_at + interval '2 seconds'
    order by a.created_at desc limit 1
  ) s on true
  left join lateral (
    select nullif(a.referrer, '') referrer, a.path from analytics_events a
    where a.session_id = s.session_id and a.created_at > b.created_at - interval '1 day'
    order by a.created_at, a.id limit 1
  ) v on true
  left join lateral (
    select
      case when bool_or(a.detalle like 'formulario paso2%' or a.detalle like 'formulario cierra paso=2%') then 2 when count(*) > 0 then 1 end paso,
      bool_or(a.detalle like 'formulario %ads=si') ads,
      bool_or(a.path = '/para-djs') para_djs,
      bool_or(a.detalle like 'toque en=Ofrezco_mis_servicios%' or a.detalle ~ '^view mode=\w+ role=(?!none|empresario)') ofrece
    from analytics_events a
    where a.session_id = s.session_id
      and a.created_at between b.created_at - interval '1 day' and b.updated_at + interval '1 day'
  ) r on true
  where not exists (select 1 from flash_bookings f
    where lower(f.requester_contact) = b.email and f.created_at >= b.created_at - interval '1 minute')
  order by b.updated_at desc limit 50;
end $$;
revoke all on function public.panel_solicitudes_sin_terminar_visita() from public, anon;
grant execute on function public.panel_solicitudes_sin_terminar_visita() to authenticated;
