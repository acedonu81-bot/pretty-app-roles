-- Invitaciones de pago para eventos, fase 1 (26 dic 2026). Aplicada en producción el 29 dic 2026,
-- gratis y sin anunciar. Diseño en docs/superpowers/specs/2026-12-25-*.
-- Ninguna tabla se lee ni se escribe con la clave pública: solo entran las funciones
-- invitacion-* y stripe-webhook, con la clave de servicio.

-- Única fuente de precios. Un servicio futuro es una fila más.
create table public.servicios_evento (
  clave text primary key,
  nombre text not null,
  centimos integer not null check (centimos >= 0),
  requiere text references public.servicios_evento(clave),
  a_la_venta boolean not null default false,
  orden smallint not null default 0
);
insert into public.servicios_evento (clave, nombre, centimos, requiere, a_la_venta, orden) values
  ('invitacion', 'Invitación', 999, null, true, 0),
  ('canciones', 'Canciones para el DJ', 399, null, false, 1),
  ('album', 'Álbum con QR', 599, null, false, 2),
  ('dedicatorias', 'Libro de dedicatorias', 399, null, false, 3),
  ('resumen', 'Resumen de la fiesta', 499, 'album', false, 4);

create table public.invitaciones (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^[A-Za-z0-9_-]{22}$'),
  intento uuid not null unique, -- lo genera el navegador: un doble toque no crea dos
  correo text not null check (length(correo) <= 254),
  origen text not null default 'web' check (origen in ('web', 'solicitud')),
  estado text not null default 'borrador' check (estado in ('borrador', 'activa', 'desactivada')),
  plantilla text not null check (length(plantilla) <= 30),
  datos jsonb not null,
  fecha date not null,
  version_acceso integer not null default 1,
  visitas integer not null default 0,
  borrar_el date not null,
  correo_enviado_en timestamptz,
  aviso_14_en timestamptz,
  aviso_3_en timestamptz,
  creada_en timestamptz not null default now(),
  activada_en timestamptz
);
create index invitaciones_correo_idx on public.invitaciones (lower(correo));
create index invitaciones_borrar_idx on public.invitaciones (borrar_el);

-- Al borrar la fiesta queda la compra, sin correo ni datos, por obligación contable.
create table public.compras_evento (
  id uuid primary key default gen_random_uuid(),
  invitacion_id uuid references public.invitaciones(id) on delete set null,
  conceptos text[] not null check (cardinality(conceptos) > 0),
  centimos integer not null check (centimos >= 0),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'pagada', 'caducada', 'devuelta')),
  stripe_sesion text unique,
  stripe_pago text unique,
  devuelto_centimos integer not null default 0,
  consentimiento_en timestamptz check (centimos = 0 or consentimiento_en is not null), -- renuncia al desistimiento: solo si se paga
  creada_en timestamptz not null default now(),
  pagada_en timestamptz,
  devuelta_en timestamptz
);
create unique index compras_evento_una_pendiente on public.compras_evento (invitacion_id) where estado = 'pendiente';
create index compras_evento_invitacion_idx on public.compras_evento (invitacion_id);

create table public.invitacion_respuestas (
  id uuid primary key default gen_random_uuid(),
  invitacion_id uuid not null references public.invitaciones(id) on delete cascade,
  navegador text not null, -- resumen cifrado del identificador del navegador
  nombre text not null check (length(nombre) between 2 and 60),
  viene boolean not null,
  acompanantes smallint not null default 0 check (acompanantes between 0 and 5),
  creada_en timestamptz not null default now(),
  cambiada_en timestamptz not null default now(),
  unique (invitacion_id, navegador)
);

-- Freno de abusos. La clave es un resumen que cambia cada día; se vacía a las 24 h.
create table public.evento_frecuencia (
  clave text not null,
  creada_en timestamptz not null default now()
);
create index evento_frecuencia_idx on public.evento_frecuencia (clave, creada_en);

do $$ declare t text; begin
  foreach t in array array['servicios_evento','invitaciones','compras_evento','invitacion_respuestas','evento_frecuencia'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Activa una compra pagada. La llaman el aviso de Stripe y la vuelta del cliente:
-- repetirla no cambia nada. Devuelve la invitación, o null si no hay tal compra.
create or replace function public.evento_activar_compra(p_sesion text, p_pago text, p_centimos integer, p_moneda text)
returns uuid language plpgsql security definer set search_path to 'public' as $$
declare c compras_evento;
begin
  select * into c from compras_evento where stripe_sesion = p_sesion for update;
  if not found then return null; end if;
  if c.estado in ('pagada', 'devuelta') then return c.invitacion_id; end if;
  if c.centimos <> p_centimos or lower(p_moneda) <> 'eur' then
    raise exception 'importe_distinto: compra %', c.id;
  end if;
  update compras_evento set estado = 'pagada', stripe_pago = p_pago, pagada_en = now() where id = c.id;
  if 'invitacion' = any(c.conceptos) then
    update invitaciones set estado = 'activa', activada_en = coalesce(activada_en, now())
      where id = c.invitacion_id and estado = 'borrador';
  end if;
  return c.invitacion_id;
end $$;

-- Gratis: deja una compra de 0 céntimos y activa. Repetirla no cambia nada.
create or replace function public.evento_activar_gratis(p_invitacion uuid, p_conceptos text[])
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform 1 from invitaciones where id = p_invitacion and estado = 'borrador' for update;
  if not found then return; end if;
  update compras_evento set estado = 'caducada' where invitacion_id = p_invitacion and estado = 'pendiente';
  insert into compras_evento (invitacion_id, conceptos, centimos, estado, pagada_en) values (p_invitacion, p_conceptos, 0, 'pagada', now());
  update invitaciones set estado = 'activa', activada_en = now() where id = p_invitacion;
end $$;

-- Devolución: completa quita lo comprado (y apaga la invitación si era la suya);
-- parcial solo se anota.
create or replace function public.evento_devolver_compra(p_pago text, p_devuelto integer)
returns text language plpgsql security definer set search_path to 'public' as $$
declare c compras_evento;
begin
  select * into c from compras_evento where stripe_pago = p_pago for update;
  if not found then return 'sin_compra'; end if;
  update compras_evento set devuelto_centimos = greatest(devuelto_centimos, p_devuelto) where id = c.id;
  if p_devuelto < c.centimos then return 'parcial'; end if;
  update compras_evento set estado = 'devuelta', devuelta_en = coalesce(devuelta_en, now()) where id = c.id;
  if 'invitacion' = any(c.conceptos) then
    update invitaciones set estado = 'desactivada' where id = c.invitacion_id;
  end if;
  return 'completa';
end $$;

-- true si aún hay cupo para esa clave (y lo gasta).
create or replace function public.evento_frecuencia_ok(p_clave text, p_max integer, p_minutos integer)
returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_clave, 0));
  if (select count(*) from evento_frecuencia where clave = p_clave and creada_en > now() - make_interval(mins => p_minutos)) >= p_max then
    return false;
  end if;
  insert into evento_frecuencia (clave) values (p_clave);
  return true;
end $$;

-- Respuesta de un invitado: una por navegador, se puede cambiar. Tope de 300.
create or replace function public.invitacion_responder(p_invitacion uuid, p_navegador text, p_nombre text, p_viene boolean, p_acompanantes integer)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  perform 1 from invitaciones where id = p_invitacion and estado = 'activa' for update;
  if not found then return 'no_disponible'; end if;
  update invitacion_respuestas set nombre = p_nombre, viene = p_viene, acompanantes = p_acompanantes, cambiada_en = now()
    where invitacion_id = p_invitacion and navegador = p_navegador;
  if found then return 'ok'; end if;
  if (select count(*) from invitacion_respuestas where invitacion_id = p_invitacion) >= 300 then return 'lleno'; end if;
  insert into invitacion_respuestas (invitacion_id, navegador, nombre, viene, acompanantes)
    values (p_invitacion, p_navegador, p_nombre, p_viene, p_acompanantes);
  return 'ok';
end $$;

create or replace function public.invitacion_visita(p_invitacion uuid)
returns void language sql security definer set search_path to 'public' as $$
  update invitaciones set visitas = visitas + 1 where id = p_invitacion;
$$;

revoke all on function public.evento_activar_compra(text, text, integer, text) from public, anon, authenticated;
revoke all on function public.evento_activar_gratis(uuid, text[]) from public, anon, authenticated;
revoke all on function public.evento_devolver_compra(text, integer) from public, anon, authenticated;
revoke all on function public.evento_frecuencia_ok(text, integer, integer) from public, anon, authenticated;
revoke all on function public.invitacion_responder(uuid, text, text, boolean, integer) from public, anon, authenticated;
revoke all on function public.invitacion_visita(uuid) from public, anon, authenticated;
grant execute on function public.evento_activar_compra(text, text, integer, text) to service_role;
grant execute on function public.evento_activar_gratis(uuid, text[]) to service_role;
grant execute on function public.evento_devolver_compra(text, integer) to service_role;
grant execute on function public.evento_frecuencia_ok(text, integer, integer) to service_role;
grant execute on function public.invitacion_responder(uuid, text, text, boolean, integer) to service_role;
grant execute on function public.invitacion_visita(uuid) to service_role;

-- Medición: `invitacion_paso` a la lista cerrada. El resto, igual que en producción (25 dic 2026).
create or replace function public.log_analytics_event(p_event_name text, p_path text default null, p_referrer text default null, p_device text default null, p_session_id text default null, p_detalle text default null)
returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  if p_event_name is null or p_event_name not in (
    'page_view', 'signup', 'login', 'flash_request', 'message_sent',
    'profile_view', 'contact_click', 'favorite', 'resources_view',
    'affiliate_click', 'search', 'search_sin_resultados', 'filtro_rol',
    'cta_click', 'auth_field_touched', 'auth_paso', 'pwa_installed',
    'pwa_session', 'partner_click', 'invitacion_paso'
  ) then
    return;
  end if;
  insert into public.analytics_events (event_name, path, referrer, device, session_id, user_id, detalle)
  values (p_event_name, left(p_path,300), left(p_referrer,200), left(p_device,20), left(p_session_id,64), auth.uid(), left(p_detalle,120));
end;
$function$;

-- Vista «Invitaciones» de Admin. Las ventas salen de las compras, no de la analítica.
create or replace function public.panel_invitaciones(p_dias integer default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare desde timestamptz := now() - make_interval(days => p_dias);
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return jsonb_build_object(
    'pasos', (select coalesce(jsonb_object_agg(d, n), '{}') from (
      select detalle d, count(distinct session_id) n from analytics_events
      where event_name = 'invitacion_paso' and created_at >= desde group by 1) x),
    'ventas', (select count(*) from compras_evento where pagada_en >= desde and centimos > 0),
    'gratis', (select count(*) from compras_evento where pagada_en >= desde and centimos = 0),
    'cobrado', (select coalesce(sum(centimos), 0) from compras_evento where pagada_en >= desde),
    'devuelto', (select coalesce(sum(devuelto_centimos), 0) from compras_evento where pagada_en >= desde),
    'productos', (select coalesce(jsonb_agg(jsonb_build_object('conceptos', conceptos, 'ventas', n, 'centimos', c) order by c desc), '[]') from (
      select conceptos, count(*) n, sum(centimos) c from compras_evento where pagada_en >= desde and centimos > 0 group by 1) x),
    'activas', (select count(*) from invitaciones where estado = 'activa'),
    'visitas', (select coalesce(sum(visitas), 0) from invitaciones where activada_en >= desde),
    'respuestas', (select count(*) from invitacion_respuestas where creada_en >= desde));
end $$;
revoke all on function public.panel_invitaciones(integer) from public, anon;
grant execute on function public.panel_invitaciones(integer) to authenticated;

-- El cron NO se programa aquí. Después de desplegar las funciones, una vez al día:
-- select cron.schedule('xpeak-invitacion-limpieza', '15 9 * * *', $job$
--   select net.http_post(
--     url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/invitacion-limpieza',
--     headers := jsonb_build_object(
--       'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_email_internal_secret'),
--       'Content-Type', 'application/json'),
--     body := '{}'::jsonb);
-- $job$);
