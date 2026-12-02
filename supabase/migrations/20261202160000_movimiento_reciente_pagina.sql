-- 2 dic 2026: página propia de Movimiento reciente (docs/superpowers/specs/2026-12-02-
-- movimiento-reciente-pagina-design.md). Lo que un plan no ve lo quita el SERVIDOR: la
-- clave no llega al navegador. actividad_reciente_panel_v2 se queda para el Inicio.

-- Filas base: copia de actividad_reciente_panel_v2 (20261201210000) con el límite como
-- parámetro. Interna: solo la llaman las funciones de abajo.
CREATE OR REPLACE FUNCTION public.movimiento_filas(p_limite integer)
 RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamp with time zone, detalle jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  RETURN QUERY
  WITH fb AS (
    SELECT b.*,
           CASE WHEN b.event_location ~ '[0-9]' THEN NULL
                ELSE NULLIF(left(trim(split_part(b.event_location, ',', 1)), 40), '') END AS sitio
      FROM public.flash_bookings b
     WHERE b.source = 'particular'
       AND COALESCE(b.es_autorregistro, false) = false
       AND b.created_by IS DISTINCT FROM b.professional_user_id
       AND b.created_at > now() - interval '30 days'
       AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                        WHERE ur.user_id = b.created_by AND ur.role::text = 'admin')
  )
  , sol AS (
      SELECT fb.created_by AS cliente,
             COALESCE(min(fb.professional_role) FILTER (WHERE fb.professional_role <> 'general'),
                      min(substring(fb.event_description from '\[([^]]+)\][^[]*$'))) AS servicio,
             public.lugar_publico(min(fb.sitio)) AS lugar,
             min(fb.created_at) AS creado,
             jsonb_strip_nulls(jsonb_build_object(
               'fecha', public.mes_publico(min(fb.event_date)),
               'personas', public.texto_publico(min(substring(fb.event_description from '\[Personas: ([^]]+)\]')), 30),
               'horario', public.texto_publico(min(substring(fb.event_description from '\[Horario: ([^]]+)\]')), 30),
               'musica', public.texto_publico(min(substring(fb.event_description from '\[Música: ([^]]+)\]')), 160),
               'evento', public.texto_publico(COALESCE(min(substring(fb.event_description from 'evento de tipo ([^.]+)\.')),
                                  min(substring(fb.event_description from '\[Particular\] \[([^]]+)\]'))), 40)
             )) AS detalle
        FROM fb
       GROUP BY fb.created_by, fb.event_date, fb.event_location
  ), con AS (
      -- 1 dic 2026: una fila por CLIENTE (antes una por conversación: la misma clienta
      -- salía dos veces con el mismo texto) con el evento, el mes y cuántos profesionales
      -- le han contestado. Fecha = la última vez que un profesional nuevo empezó a hablar con ella.
      -- El admin ve además los nombres ('quien') para saber cuál es cuál.
      SELECT CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END AS cliente,
             mode() WITHIN GROUP (ORDER BY pro.role) AS servicio, public.lugar_publico(min(left(trim(pro.city_ref), 40))) AS lugar, max(cv.ultimo) AS creado,
             jsonb_strip_nulls(jsonb_build_object(
               'n', count(*),
               'evento', public.texto_publico(min(ev.evento), 40),
               'fecha', public.mes_publico(min(ev.fecha)),
               'quien', CASE WHEN public.es_admin()
                             THEN COALESCE(min(cli.display_name), 'Cliente') || ' ↔ ' || string_agg(pro.display_name, ', ' ORDER BY cv.ultimo)
                        END)) AS detalle
        FROM (
          SELECT c.id, c.participant_a AS a, c.participant_b AS b, max(s.primero) AS ultimo
            FROM public.conversations c
            JOIN (
              SELECT m.conversation_id, m.sender_id, min(m.created_at) AS primero
                FROM public.messages m
               WHERE m.deleted_at IS NULL
               GROUP BY m.conversation_id, m.sender_id
            ) s ON s.conversation_id = c.id
           WHERE c.participant_a <> c.participant_b
             AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                              WHERE ur.role::text = 'admin' AND ur.user_id IN (c.participant_a, c.participant_b))
           GROUP BY c.id
          HAVING count(*) >= 2 AND max(s.primero) > now() - interval '30 days'
        ) cv
        JOIN LATERAL (
          SELECT p.user_id, p.display_name, p.role, p.city_ref FROM public.profiles p
           WHERE p.user_id IN (cv.a, cv.b)
             AND p.validation_status = 'approved'
             AND COALESCE(p.is_seed_profile, false) = false AND COALESCE(p.is_seed, false) = false
             AND p.role NOT IN ('empresario', 'pending', 'particular', 'organizador', 'admin')
           ORDER BY p.created_at LIMIT 1
        ) pro ON true
        LEFT JOIN LATERAL (
          SELECT p.user_id, p.display_name FROM public.profiles p
           WHERE p.user_id = CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
           ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1
        ) cli ON true
        LEFT JOIN LATERAL (
          SELECT substring(b.event_description from 'evento de tipo ([^.]+)\.') AS evento, b.event_date AS fecha
            FROM public.flash_bookings b
           WHERE b.created_by = CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
             AND b.created_at > now() - interval '60 days'
           ORDER BY (b.professional_user_id = pro.user_id) DESC, b.created_at DESC LIMIT 1
        ) ev ON true
       WHERE NOT EXISTS (SELECT 1 FROM public.profiles s
                          WHERE s.user_id IN (cv.a, cv.b) AND COALESCE(s.is_seed_profile, false))
       GROUP BY CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
  )
  SELECT x.tipo, x.servicio, x.lugar, x.creado, x.detalle
    FROM (
      SELECT 'solicitud'::text AS tipo, sol.servicio, sol.lugar, sol.creado, sol.detalle
        FROM sol
       WHERE sol.cliente NOT IN (SELECT con.cliente FROM con)
      UNION ALL
      -- Contacto + los datos de su solicitud (personas, horario, música) para abrirla.
      SELECT 'contacto'::text, con.servicio, con.lugar, con.creado,
             COALESCE((SELECT sol.detalle FROM sol WHERE sol.cliente = con.cliente
                        ORDER BY sol.creado DESC LIMIT 1), '{}'::jsonb) || con.detalle
        FROM con
      UNION ALL
      SELECT 'oferta'::text,
             COALESCE(er.roles_needed[1], er.event_type),
             public.lugar_publico(CASE WHEN er.city ~ '[0-9]' THEN NULL ELSE left(trim(er.city), 40) END),
             er.created_at,
             NULL::jsonb
        FROM public.event_requests er
       WHERE er.created_at > now() - interval '30 days'
         AND er.status = 'open'
         AND (er.expires_at IS NULL OR er.expires_at > now())
         AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                          WHERE ur.user_id::text = er.client_user_id AND ur.role::text = 'admin')
    ) x
   ORDER BY x.creado DESC
   LIMIT least(greatest(coalesce(p_limite, 50), 1), 50);
END;
$function$;
REVOKE ALL ON FUNCTION public.movimiento_filas(integer) FROM PUBLIC, anon, authenticated;

-- Qué ve quien pregunta. ES EL INTERRUPTOR: para volver a "todo a la vista" en todos los
-- planes, reemplazar el cuerpo por SELECT 'premium'. Cerrado por defecto: sin perfil o con
-- un plan desconocido, 'base'.
CREATE OR REPLACE FUNCTION public.movimiento_nivel()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.es_admin() THEN 'premium'
    ELSE COALESCE((
      SELECT CASE public.plan_para_limites(p.id, p.subscription_tier)
               WHEN 'business' THEN 'premium'
               WHEN 'starter' THEN 'profesional'
               WHEN 'pre' THEN 'profesional'
               ELSE 'base'
             END
        FROM public.profiles p
       WHERE p.user_id = auth.uid()
       ORDER BY p.is_primary DESC NULLS LAST, p.created_at
       LIMIT 1), 'base')
  END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_nivel() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_nivel() TO authenticated;

-- Hasta 50 filas de los últimos 30 días, con lo que no toca ya quitado.
-- base: sin personas, horario, música ni cuántos hablan. profesional: sin horario, música
-- ni cuántos hablan, salvo la muestra (la solicitud más reciente de hoy, hora de Madrid).
CREATE OR REPLACE FUNCTION public.movimiento_reciente_pagina()
RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamptz, detalle jsonb, oculto text[], muestra boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_nivel text;
  v_quitar text[];
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  v_nivel := public.movimiento_nivel();
  v_quitar := CASE v_nivel
                WHEN 'premium' THEN ARRAY[]::text[]
                WHEN 'profesional' THEN ARRAY['horario', 'musica', 'n']
                ELSE ARRAY['personas', 'horario', 'musica', 'n']
              END;
  RETURN QUERY
  WITH f AS (
    SELECT m.*, row_number() OVER (ORDER BY m.creado DESC) AS pos FROM public.movimiento_filas(50) m
  ), mu AS (
    SELECT min(f.pos) AS pos FROM f
     WHERE f.tipo IN ('solicitud', 'contacto')
       AND (f.creado AT TIME ZONE 'Europe/Madrid')::date = (now() AT TIME ZONE 'Europe/Madrid')::date
  )
  SELECT f.tipo, f.servicio, f.lugar, f.creado,
         CASE WHEN es_muestra THEN f.detalle ELSE f.detalle - v_quitar END,
         CASE WHEN es_muestra THEN ARRAY[]::text[]
              ELSE ARRAY(SELECT k FROM unnest(v_quitar) k WHERE f.detalle ? k) END,
         es_muestra
    FROM f
    CROSS JOIN mu
    CROSS JOIN LATERAL (SELECT COALESCE(v_nivel = 'profesional' AND f.pos = mu.pos, false) AS es_muestra) x
   ORDER BY f.creado DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_reciente_pagina() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_reciente_pagina() TO authenticated;

-- Cifras de la cabecera (30 días): solicitudes de clientes, clientes que ya hablan con
-- profesionales y zonas distintas. Mismos filtros que las filas.
CREATE OR REPLACE FUNCTION public.movimiento_resumen()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  RETURN (
    SELECT jsonb_build_object(
      'solicitudes', public.actividad_reciente_resumen(),
      'conversaciones', count(*) FILTER (WHERE m.tipo = 'contacto'),
      'zonas', count(DISTINCT m.lugar))
      FROM public.movimiento_filas(50) m);
END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_resumen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_resumen() TO authenticated;

-- La web ya no usa actividad_reciente_panel_v2 (el Inicio lee movimiento_reciente_pagina,
-- que recorta por plan). v2 manda horario, música y cuántos hablan a todos: se cierra
-- para los usuarios para que no se pueda saltar el recorte llamándola directamente.
-- Aplicar junto con el despliegue de la web (una pestaña vieja del Inicio dejará de
-- enseñar la fila hasta recargar; no rompe nada).
REVOKE ALL ON FUNCTION public.actividad_reciente_panel_v2() FROM PUBLIC, anon, authenticated;
