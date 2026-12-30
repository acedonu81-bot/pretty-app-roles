-- El panel de invitaciones dice quién ha creado cada una (Daniel, 30 dic 2026).
-- Solo cambia `creadas`; lo demás, igual que en 20261230130000.
-- Al borrarse la fiesta queda la compra sin datos: esa fila sale sin nombre ni correo.
create or replace function public.panel_invitaciones(p_dias integer default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  -- La página se anunció el 30 dic 2026 a las 8:05: lo de antes son pruebas del equipo.
  desde timestamptz := greatest(now() - make_interval(days => p_dias), '2026-12-30 07:05:00+00');
  -- Admins y las otras cuentas de Daniel y Javier Acedo.
  equipo uuid[] := array(select user_id from user_roles where role = 'admin')
    || array['6b9d2a99-b8bc-4ad9-bb4a-a1a48396eea8', 'eec12fe2-03d6-43a3-ad74-a8f117604253']::uuid[];
  nuestras uuid[] := array(select i.id from invitaciones i join auth.users u on lower(u.email) = lower(i.correo) where u.id = any(equipo));
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return jsonb_build_object(
    'pasos', (select coalesce(jsonb_object_agg(d, n), '{}') from (
      select detalle d, count(distinct session_id) n from analytics_events
      where event_name = 'invitacion_paso' and created_at >= desde
        and session_id not in (select z.session_id from analytics_events z where z.user_id = any(equipo) and z.session_id <> 'no-session')
      group by 1) x),
    'ventas', (select count(*) from compras_evento where pagada_en >= desde and centimos > 0),
    'gratis', (select count(*) from compras_evento where pagada_en >= desde and centimos = 0
      and (invitacion_id is null or invitacion_id <> all(nuestras))),
    'cobrado', (select coalesce(sum(centimos), 0) from compras_evento where pagada_en >= desde),
    'devuelto', (select coalesce(sum(devuelto_centimos), 0) from compras_evento where pagada_en >= desde),
    'productos', (select coalesce(jsonb_agg(jsonb_build_object('conceptos', conceptos, 'ventas', n, 'centimos', c) order by c desc), '[]') from (
      select conceptos, count(*) n, sum(centimos) c from compras_evento where pagada_en >= desde and centimos > 0 group by 1) x),
    -- Las 200 últimas. El nombre: el de su cuenta o, si no tiene, el que puso al pedir un profesional.
    'creadas', (select coalesce(jsonb_agg(to_jsonb(x) order by x.creada_en desc), '[]') from (
      select c.id, c.pagada_en creada_en, i.correo, i.origen, i.fecha,
        i.datos->>'tipo' tipo, i.datos->>'nombre' festejado,
        coalesce(
          (select nullif(trim(p.display_name), '') from auth.users u join profiles p on p.user_id = u.id
            where lower(u.email) = lower(i.correo) order by p.is_primary desc nulls last limit 1),
          (select nullif(trim(f.requester_name), '') from flash_bookings f
            where lower(trim(f.requester_contact)) = lower(i.correo) order by f.created_at desc limit 1)) nombre,
        (select count(*) from invitacion_respuestas r where r.invitacion_id = i.id) respuestas
      from compras_evento c left join invitaciones i on i.id = c.invitacion_id
      where c.pagada_en >= desde and 'invitacion' = any(c.conceptos)
        and (c.centimos > 0 or c.invitacion_id is null or c.invitacion_id <> all(nuestras))
      order by c.pagada_en desc limit 200) x),
    'activas', (select count(*) from invitaciones where estado = 'activa' and id <> all(nuestras)),
    'visitas', (select coalesce(sum(visitas), 0) from invitaciones where activada_en >= desde and id <> all(nuestras)),
    'respuestas', (select count(*) from invitacion_respuestas where creada_en >= desde and invitacion_id <> all(nuestras)));
end $$;
revoke all on function public.panel_invitaciones(integer) from public, anon;
grant execute on function public.panel_invitaciones(integer) to authenticated;
