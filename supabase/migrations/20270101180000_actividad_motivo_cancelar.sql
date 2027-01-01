-- Actividad del panel admin: junto a «cancelled» va el motivo que dio el cliente tras cancelar, como
-- «cancelled|probando» (1 ene 2027). Aplicar DESPUÉS de publicar la web que lo entiende.
create or replace function public.panel_admin_activity()
 returns table(tipo text, cuando timestamp with time zone, quien text, detalle text, lugar text, contacto text, ref text, pendiente boolean, que_pide text, cuando_evento text, user_id uuid)
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return query
    select a.tipo, a.cuando, a.quien,
      case
        when a.tipo = 'alta' and a.detalle = 'pending'
          and exists (select 1 from public.flash_bookings f where f.created_by = a.user_id and f.source = 'particular')
          then 'particular'
        when a.tipo = 'solicitud' and a.detalle = 'cancelled' then 'cancelled' || coalesce((
          select '|' || split_part(e.detalle, '|', 2)
          from public.flash_bookings f
          join public.analytics_events e on e.user_id = f.created_by
          where f.id::text = a.ref and f.source = 'particular' and f.relevada_at is null
            and e.event_name = 'particular_responde_correo' and e.detalle like 'motivo\_cancelar|%'
            and e.created_at >= f.created_at
          order by e.created_at limit 1), '')
        else a.detalle end,
      a.lugar, a.contacto, a.ref, a.pendiente, a.que_pide, a.cuando_evento, a.user_id
    from (select * from public.admin_activity union all select * from public.admin_actividad_directas) a
    order by a.cuando desc;
end;
$function$;
