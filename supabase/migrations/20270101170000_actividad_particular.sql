-- Actividad del panel admin: el alta de quien ha enviado una solicitud desde el formulario sale como
-- «particular» y no como «pending» (1 ene 2027). Solo cambia lo que se lee: profiles.role no se toca.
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
      case when a.tipo = 'alta' and a.detalle = 'pending'
        and exists (select 1 from public.flash_bookings f where f.created_by = a.user_id and f.source = 'particular')
        then 'particular' else a.detalle end,
      a.lugar, a.contacto, a.ref, a.pendiente, a.que_pide, a.cuando_evento, a.user_id
    from (select * from public.admin_activity union all select * from public.admin_actividad_directas) a
    order by a.cuando desc;
end;
$function$;
