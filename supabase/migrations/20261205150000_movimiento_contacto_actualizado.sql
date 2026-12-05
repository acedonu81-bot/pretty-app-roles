-- 5 dic 2026 (Daniel): cada vez que alguien escribía por primera vez en una
-- conversación, la fila "Cliente y DJ ya están hablando" se ponía la fecha de
-- ese mensaje y subía arriba del Movimiento como si fuera una oferta nueva de
-- cumpleaños. "Ni tanto ni tan poco":
--  * La fila de contacto conserva la fecha de SU solicitud (no salta arriba);
--    la última novedad de la conversación va aparte en detalle.actualizado y la
--    pantalla la enseña como "Actualizado hace X".
--  * Una fila por cliente Y evento: si el mismo cliente pide otra fiesta (otra
--    fecha), sí sale como solicitud nueva.
--  * Solo cuentan conversaciones con una solicitud de particular detrás. Fuera
--    los chats sueltos (cuenta XPEAK avisando a un DJ, agencias saludando).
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
             fb.event_date AS fecha_ev,
             COALESCE(min(fb.professional_role) FILTER (WHERE fb.professional_role <> 'general'),
                      min(substring(fb.event_description from '\[([^]]+)\][^[]*$'))) AS servicio,
             public.lugar_publico(min(fb.sitio)) AS lugar,
             min(fb.created_at) AS creado,
             jsonb_strip_nulls(jsonb_build_object(
               'fecha', public.mes_publico(min(fb.event_date)),
               -- 2 dic 2026 (Me apunto): clave opaca de la solicitud. movimiento_reciente_pagina la quita siempre.
               'clave', (array_agg(fb.id ORDER BY fb.created_at, fb.id))[1],
               'personas', public.texto_publico(min(substring(fb.event_description from '\[Personas: ([^]]+)\]')), 30),
               'horario', public.texto_publico(min(substring(fb.event_description from '\[Horario: ([^]]+)\]')), 30),
               'musica', public.texto_publico(min(substring(fb.event_description from '\[Música: ([^]]+)\]')), 160),
               'evento', public.texto_publico(COALESCE(min(substring(fb.event_description from 'evento de tipo ([^.]+)\.')),
                                  min(substring(fb.event_description from '\[Particular\] \[([^]]+)\]'))), 40)
             )) AS detalle
        FROM fb
       GROUP BY fb.created_by, fb.event_date, fb.event_location
  ), con AS (
      -- Una fila por cliente y evento, con cuántos profesionales le han contestado.
      -- El admin ve además los nombres ('quien') para saber cuál es cuál.
      SELECT CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END AS cliente,
             ev.fecha AS fecha_ev,
             mode() WITHIN GROUP (ORDER BY pro.role) AS servicio, public.lugar_publico(min(left(trim(pro.city_ref), 40))) AS lugar,
             max(cv.ultimo) AS actualizado,
             jsonb_strip_nulls(jsonb_build_object(
               'n', count(*),
               'evento', public.texto_publico(min(ev.evento), 40),
               'fecha', public.mes_publico(min(ev.fecha)),
               'actualizado', max(cv.ultimo),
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
        -- JOIN (antes LEFT): sin solicitud de particular detrás no es movimiento.
        JOIN LATERAL (
          SELECT substring(b.event_description from 'evento de tipo ([^.]+)\.') AS evento, b.event_date AS fecha
            FROM public.flash_bookings b
           WHERE b.created_by = CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
             AND b.source = 'particular'
             AND b.created_at > now() - interval '60 days'
           ORDER BY (b.professional_user_id = pro.user_id) DESC, b.created_at DESC LIMIT 1
        ) ev ON true
       WHERE NOT EXISTS (SELECT 1 FROM public.profiles s
                          WHERE s.user_id IN (cv.a, cv.b) AND COALESCE(s.is_seed_profile, false))
       GROUP BY CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END, ev.fecha
  )
  SELECT x.tipo, x.servicio, x.lugar, x.creado, x.detalle
    FROM (
      SELECT 'solicitud'::text AS tipo, sol.servicio, sol.lugar, sol.creado, sol.detalle
        FROM sol
       WHERE NOT EXISTS (SELECT 1 FROM con
                          WHERE con.cliente = sol.cliente AND con.fecha_ev IS NOT DISTINCT FROM sol.fecha_ev)
      UNION ALL
      -- Contacto + los datos de su solicitud (personas, horario, música) para abrirla.
      -- Fecha = la de la solicitud; si no hay (más de 30 días), la última novedad.
      SELECT 'contacto'::text, con.servicio, con.lugar,
             COALESCE((SELECT min(sol.creado) FROM sol
                        WHERE sol.cliente = con.cliente AND sol.fecha_ev IS NOT DISTINCT FROM con.fecha_ev), con.actualizado),
             COALESCE((SELECT sol.detalle FROM sol
                        WHERE sol.cliente = con.cliente AND sol.fecha_ev IS NOT DISTINCT FROM con.fecha_ev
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
