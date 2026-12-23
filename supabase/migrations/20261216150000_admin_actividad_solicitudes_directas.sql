-- 16 dic 2026: las solicitudes directas a UN profesional (botón "Escríbele" / "Solicitar
-- presupuesto") van como mensaje de chat y no crean fila en flash_bookings, así que el
-- panel de Actividad no las veía (solo llegaba el correo). Se añaden como movimiento.
create or replace view public.admin_actividad_directas as
select
  case when exists (select 1 from messages r where r.conversation_id = m.conversation_id
                    and r.sender_id <> m.sender_id and r.created_at > m.created_at)
       then 'solicitud' else 'solicitud_pendiente' end::text as tipo,
  m.created_at as cuando,
  coalesce(nullif(trim(ps.display_name), ''), 'Cliente sin nombre') as quien,
  case when exists (select 1 from messages r where r.conversation_id = m.conversation_id
                    and r.sender_id <> m.sender_id and r.created_at > m.created_at)
       then 'disponible' else 'sin responder' end::text as detalle,
  coalesce(nullif(trim(substring(m.content from 'Lugar: ([^\n]+)')), ''), '—') as lugar,
  u.email::text as contacto,
  m.id::text as ref,
  not exists (select 1 from messages r where r.conversation_id = m.conversation_id
              and r.sender_id <> m.sender_id and r.created_at > m.created_at) as pendiente,
  ('Directa a ' || coalesce(pp.display_name, 'un profesional') || ' (por el chat): '
    || coalesce(trim(substring(m.content from 'Busco: ([^\n]+)')), '')
    || ' · ' || coalesce(trim(substring(m.content from 'Evento: ([^\n]+)')), ''))::text as que_pide,
  nullif(trim(substring(m.content from 'Fecha: ([^\n]+)')), '')::text as cuando_evento,
  pp.user_id as user_id
from messages m
join conversations c on c.id = m.conversation_id
join profiles pp on pp.user_id = case when c.participant_a = m.sender_id then c.participant_b else c.participant_a end
left join profiles ps on ps.user_id = m.sender_id
left join auth.users u on u.id = m.sender_id
where m.content like 'Hola, te escribo desde tu perfil de XPEAK%'
  and not exists (select 1 from admin_actividad_ocultada o where o.clave = ('solicitud' || m.id::text) or o.clave = ('solicitud_pendiente' || m.id::text));
revoke all on public.admin_actividad_directas from anon, authenticated;

create or replace function public.panel_admin_activity()
returns table(tipo text, cuando timestamptz, quien text, detalle text, lugar text, contacto text, ref text,
              pendiente boolean, que_pide text, cuando_evento text, user_id uuid)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return query
    select a.tipo, a.cuando, a.quien, a.detalle, a.lugar, a.contacto, a.ref, a.pendiente, a.que_pide, a.cuando_evento, a.user_id
    from (select * from public.admin_activity union all select * from public.admin_actividad_directas) a
    order by a.cuando desc;
end;
$$;

-- La insignia de "nuevo" del menú también las cuenta.
create or replace function public.admin_activity_nuevos()
returns integer language plpgsql security definer set search_path to 'public' as $$
declare v_desde timestamptz; v_n integer;
begin
  if not exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin') then return 0; end if;
  select seen_at into v_desde from public.admin_activity_seen where user_id = auth.uid();
  if v_desde is null then
    v_desde := now() - interval '7 days';
    insert into public.admin_activity_seen (user_id, seen_at) values (auth.uid(), v_desde) on conflict (user_id) do nothing;
  end if;
  select (select count(*) from public.admin_activity where cuando > v_desde)
       + (select count(*) from public.admin_actividad_directas where cuando > v_desde) into v_n;
  return coalesce(v_n, 0);
end;
$$;
