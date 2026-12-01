-- 1 dic 2026: "Online ahora" mostraba como "Visitante /auth" las pestañas de
-- Daniel mientras cambiaba de cuenta (Daniel Torrez <-> XPEAK EVENTOS).
-- es_trafico_propio(user_id) solo quita los eventos CON usuario; los ratos sin
-- sesión de esa misma pestaña (user_id null) se colaban. Y la comprobación de
-- "esta pestaña ya tiene usuario" no los veía porque los eventos con usuario
-- propio ya se habían quitado antes.
--
-- Ahora: toda pestaña (session_id) en la que haya entrado una cuenta propia
-- cuenta entera como tráfico propio, también lo que hizo sin sesión. Además,
-- las pestañas con la misma huella diaria (analytics_sesion_visitante) que
-- una de esas. Se aplica a Online ahora, Quién está online, Usuarios y
-- Sesiones/Visitas por día. Mismas firmas y permisos.

CREATE OR REPLACE FUNCTION public.analytics_sesiones_propias(p_desde timestamptz)
RETURNS TABLE (session_id text)
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH usuarios AS (
    SELECT DISTINCT e.user_id FROM public.analytics_events e
    WHERE e.created_at >= p_desde AND e.user_id IS NOT NULL
  ),
  propios AS (
    SELECT u.user_id FROM usuarios u WHERE public.es_trafico_propio(u.user_id)
  ),
  ses AS (
    SELECT DISTINCT e.session_id FROM public.analytics_events e
    JOIN propios p ON p.user_id = e.user_id
    WHERE e.created_at >= p_desde AND e.session_id IS NOT NULL
  ),
  vis AS (
    SELECT DISTINCT v.visitante FROM public.analytics_sesion_visitante v
    JOIN ses s ON s.session_id = v.session_id
  )
  SELECT s.session_id FROM ses s
  UNION
  SELECT v.session_id FROM public.analytics_sesion_visitante v
  JOIN vis ON vis.visitante = v.visitante;
$function$;

REVOKE ALL ON FUNCTION public.analytics_sesiones_propias(timestamptz) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.analytics_online_ahora()
RETURNS TABLE (online bigint)
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH propias AS (
    SELECT p.session_id FROM public.analytics_sesiones_propias(now() - interval '1 day') p
  ),
  ev AS (
    SELECT e.user_id, e.session_id, v.visitante
    FROM public.analytics_events e
    LEFT JOIN public.analytics_sesion_visitante v ON v.session_id = e.session_id
    WHERE e.created_at >= now() - interval '5 minutes'
      AND e.session_id IS NOT NULL
      AND NOT (e.event_name = 'auth_paso' AND coalesce(e.detalle, '') = 'captcha_ok')
      AND NOT public.es_trafico_propio(e.user_id)
      AND e.session_id NOT IN (SELECT session_id FROM propias)
  )
  SELECT count(DISTINCT coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id))::bigint AS online
  FROM ev
  WHERE ev.user_id IS NOT NULL
     OR NOT EXISTS (
       SELECT 1 FROM ev x
       WHERE x.user_id IS NOT NULL
         AND (x.session_id = ev.session_id OR (ev.visitante IS NOT NULL AND x.visitante = ev.visitante))
     );
$function$;

CREATE OR REPLACE FUNCTION public.analytics_quien_online()
RETURNS TABLE (session_id text, ultima_pagina text, device text, hace_segundos integer, display_name text, rol text, detalle text)
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH propias AS (
    SELECT p.session_id FROM public.analytics_sesiones_propias(now() - interval '1 day') p
  ),
  ev AS (
    SELECT e.session_id, e.path, e.device, e.created_at, e.user_id, e.detalle, v.visitante
    FROM public.analytics_events e
    LEFT JOIN public.analytics_sesion_visitante v ON v.session_id = e.session_id
    WHERE e.created_at >= now() - interval '5 minutes'
      AND e.session_id IS NOT NULL
      AND NOT (e.event_name = 'auth_paso' AND coalesce(e.detalle, '') = 'captcha_ok')
      AND NOT public.es_trafico_propio(e.user_id)
      AND e.session_id NOT IN (SELECT session_id FROM propias)
  ),
  ultimos AS (
    SELECT DISTINCT ON (coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id))
      ev.session_id, ev.path, ev.device, ev.created_at, ev.user_id, ev.detalle
    FROM ev
    WHERE ev.user_id IS NOT NULL
       OR NOT EXISTS (
         SELECT 1 FROM ev x
         WHERE x.user_id IS NOT NULL
           AND (x.session_id = ev.session_id OR (ev.visitante IS NOT NULL AND x.visitante = ev.visitante))
       )
    ORDER BY coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id), ev.created_at DESC
  )
  SELECT u.session_id, u.path AS ultima_pagina, u.device,
    extract(epoch FROM (now() - u.created_at))::int AS hace_segundos,
    p.display_name, p.role AS rol, u.detalle
  FROM ultimos u
  LEFT JOIN LATERAL (
    SELECT display_name, role FROM public.profiles
    WHERE profiles.user_id = u.user_id
    ORDER BY is_primary DESC NULLS LAST LIMIT 1
  ) p ON u.user_id IS NOT NULL
  ORDER BY u.created_at DESC
  LIMIT 50;
$function$;

CREATE OR REPLACE FUNCTION public.analytics_usuarios_unicos(p_dias integer DEFAULT 30, p_desde_medianoche boolean DEFAULT false)
RETURNS TABLE (usuarios bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH desde AS (
    SELECT CASE
      WHEN p_desde_medianoche THEN date_trunc('day', now() AT TIME ZONE 'Europe/Madrid') AT TIME ZONE 'Europe/Madrid'
      ELSE now() - (LEAST(GREATEST(p_dias, 1), 365) || ' days')::interval
    END AS t
  )
  SELECT count(DISTINCT e.session_id)::bigint AS usuarios
  FROM public.analytics_events e, desde
  WHERE e.created_at >= desde.t
    AND NOT public.es_trafico_propio(e.user_id)
    AND e.session_id NOT IN (
      SELECT p.session_id FROM public.analytics_sesiones_propias((SELECT t FROM desde)) p
    );
$function$;

CREATE OR REPLACE FUNCTION public.analytics_por_dia(p_dias integer DEFAULT 30)
RETURNS TABLE (dia date, visitas bigint, sesiones bigint, registros bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH dias AS (
    SELECT generate_series(
      (now() AT TIME ZONE 'Europe/Madrid')::date - (LEAST(GREATEST(p_dias, 1), 365) - 1),
      (now() AT TIME ZONE 'Europe/Madrid')::date,
      '1 day'::interval
    )::date AS dia
  ),
  propias AS (
    SELECT p.session_id FROM public.analytics_sesiones_propias(
      now() - (LEAST(GREATEST(p_dias, 1), 365) || ' days')::interval) p
  ),
  ev AS (
    SELECT (created_at AT TIME ZONE 'Europe/Madrid')::date AS dia, event_name, session_id
    FROM public.analytics_events
    WHERE created_at >= now() - (LEAST(GREATEST(p_dias, 1), 365) || ' days')::interval
      AND NOT public.es_trafico_propio(analytics_events.user_id)
      AND (analytics_events.session_id IS NULL
           OR analytics_events.session_id NOT IN (SELECT session_id FROM propias))
  )
  SELECT d.dia,
    count(*) FILTER (WHERE e.event_name = 'page_view')::bigint AS visitas,
    count(DISTINCT e.session_id) FILTER (WHERE e.event_name = 'page_view')::bigint AS sesiones,
    count(*) FILTER (WHERE e.event_name = 'signup')::bigint AS registros
  FROM dias d LEFT JOIN ev e ON e.dia = d.dia
  GROUP BY d.dia ORDER BY d.dia;
$function$;
