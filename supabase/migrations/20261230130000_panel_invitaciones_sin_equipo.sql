-- El panel de invitaciones no cuenta al equipo (Daniel, 30 dic 2026).
-- El dinero cobrado sí se cuenta entero. Sin sesión iniciada, los aparatos del equipo
-- no mandan nada: useIsAdmin los marca (lib/track.ts).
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
    'activas', (select count(*) from invitaciones where estado = 'activa' and id <> all(nuestras)),
    'visitas', (select coalesce(sum(visitas), 0) from invitaciones where activada_en >= desde and id <> all(nuestras)),
    'respuestas', (select count(*) from invitacion_respuestas where creada_en >= desde and invitacion_id <> all(nuestras)));
end $$;
revoke all on function public.panel_invitaciones(integer) from public, anon;
grant execute on function public.panel_invitaciones(integer) to authenticated;
