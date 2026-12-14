-- Formularios de solicitud a medias (14 dic 2026): lo escrito queda guardado aunque
-- no se envíe. Sin acceso directo: se escribe por la función y solo lo lee el admin.
create table if not exists public.solicitudes_borrador (
  id uuid primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  enviado boolean not null default false,
  path text, origen text, service text, event_type text, event_date text, location text,
  name text, email text, phone text, personas text, horario text, musica text, message text, profesional text
);
alter table public.solicitudes_borrador enable row level security;
revoke all on public.solicitudes_borrador from anon, authenticated;

create or replace function public.guardar_solicitud_borrador(p_id uuid, p_datos jsonb, p_enviado boolean default false)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if p_id is null or p_datos is null or pg_column_size(p_datos) > 8000 then return; end if;
  if not exists (select 1 from solicitudes_borrador where id = p_id) then
    -- Freno contra envíos automáticos y borrado de lo viejo (90 días).
    if (select count(*) from solicitudes_borrador where created_at > now() - interval '1 hour') >= 300 then return; end if;
    delete from solicitudes_borrador where created_at < now() - interval '90 days';
  end if;
  insert into solicitudes_borrador as b (id, enviado, path, origen, service, event_type, event_date, location,
    name, email, phone, personas, horario, musica, message, profesional)
  values (p_id, coalesce(p_enviado, false),
    left(p_datos->>'path', 200), left(p_datos->>'origen', 100), left(p_datos->>'service', 40),
    left(p_datos->>'eventType', 40), left(p_datos->>'date', 20), left(p_datos->>'location', 80),
    left(p_datos->>'name', 60), lower(trim(left(p_datos->>'email', 254))), left(p_datos->>'phone', 30),
    left(p_datos->>'personas', 30), left(p_datos->>'horario', 40), left(p_datos->>'musica', 200),
    left(p_datos->>'message', 600), left(p_datos->>'profesional', 80))
  on conflict (id) do update set
    updated_at = now(), enviado = b.enviado or excluded.enviado, path = excluded.path,
    service = excluded.service, event_type = excluded.event_type, event_date = excluded.event_date,
    location = excluded.location, name = excluded.name, email = excluded.email, phone = excluded.phone,
    personas = excluded.personas, horario = excluded.horario, musica = excluded.musica,
    message = excluded.message, profesional = excluded.profesional;
end $$;
revoke all on function public.guardar_solicitud_borrador(uuid, jsonb, boolean) from public;
grant execute on function public.guardar_solicitud_borrador(uuid, jsonb, boolean) to anon, authenticated;

-- Las que no han acabado en solicitud: a medias o enviadas sin confirmar.
create or replace function public.panel_solicitudes_sin_terminar()
returns setof public.solicitudes_borrador language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return query
    select b.* from solicitudes_borrador b
    where not exists (select 1 from flash_bookings f
      where lower(f.requester_contact) = b.email and f.created_at >= b.created_at - interval '1 minute')
    order by b.updated_at desc limit 50;
end $$;
revoke all on function public.panel_solicitudes_sin_terminar() from public, anon;
grant execute on function public.panel_solicitudes_sin_terminar() to authenticated;

-- "Online ahora": quien ya mandó su salida deja de contar (antes seguía 5 minutos).
do $$
declare def text;
begin
  def := pg_get_functiondef('public.analytics_quien_online()'::regprocedure);
  def := replace(def, 'FROM ultimos u' || chr(10), 'FROM (SELECT * FROM ultimos WHERE coalesce(detalle, '''') !~ ''^(permanencia )?salida '') u' || chr(10));
  if position('permanencia' in def) = 0 then raise exception 'no se pudo editar analytics_quien_online'; end if;
  execute def;
end $$;

do $$
declare def text;
begin
  def := pg_get_functiondef('public.analytics_online_ahora()'::regprocedure);
  def := replace(def, 'SELECT e.user_id, e.session_id, v.visitante', 'SELECT e.user_id, e.session_id, v.visitante, e.detalle, e.created_at');
  def := replace(def, 'SELECT count(DISTINCT coalesce(ev.user_id::text, ''v:'' || ev.visitante, ev.session_id))::bigint AS online' || chr(10) || '  FROM ev',
    'SELECT count(*)::bigint AS online' || chr(10) || '  FROM (SELECT DISTINCT ON (coalesce(ev.user_id::text, ''v:'' || ev.visitante, ev.session_id)) ev.detalle FROM ev');
  def := replace(def, 'x.visitante = ev.visitante))' || chr(10) || '     );',
    'x.visitante = ev.visitante))' || chr(10) || '     )' || chr(10) || '   ORDER BY coalesce(ev.user_id::text, ''v:'' || ev.visitante, ev.session_id), ev.created_at DESC) z' || chr(10) || '  WHERE coalesce(z.detalle, '''') !~ ''^(permanencia )?salida '';');
  if position('permanencia' in def) = 0 then raise exception 'no se pudo editar analytics_online_ahora'; end if;
  execute def;
end $$;
