-- 1 ene 2027 (Daniel): una solicitud que el cliente ha cancelado deja de salir en Movimiento,
-- no se cuenta en "solicitudes del último mes" y nadie puede pulsar "Me apunto" en ella
-- (antes se abría a las 2 horas y le escribían a alguien que ya no buscaba).
-- En el panel de admin sigue saliendo, como cancelada.

-- Misma regla que estadoFiesta() en _shared/tuFiestaReglas.ts: cancelada por el cliente (no por
-- relevo) y sin ningún profesional vivo.
CREATE OR REPLACE FUNCTION public.solicitud_cancelada(p_cliente uuid, p_fecha text, p_lugar text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE(bool_or(g.status = 'cancelled' AND g.relevada_at IS NULL), false)
     AND NOT COALESCE(bool_or(g.status IN ('pending', 'disponible', 'confirmed', 'accepted', 'completed', 'closed')), false)
    FROM public.flash_bookings g
   WHERE g.source = 'particular' AND g.created_by = p_cliente
     AND g.event_date IS NOT DISTINCT FROM p_fecha
     AND g.event_location IS NOT DISTINCT FROM p_lugar;
$$;
REVOKE ALL ON FUNCTION public.solicitud_cancelada(uuid, text, text) FROM PUBLIC, anon, authenticated;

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
       AND NOT public.solicitud_cancelada(b.created_by, b.event_date, b.event_location)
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
             mode() WITHIN GROUP (ORDER BY pro.role) AS servicio, public.lugar_publico(min(ev.sitio)) AS lugar,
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
          SELECT substring(b.event_description from 'evento de tipo ([^.]+)\.') AS evento, b.event_date AS fecha, b.event_location AS donde,
                 CASE WHEN b.event_location ~ '[0-9]' THEN NULL
                      ELSE NULLIF(left(trim(split_part(b.event_location, ',', 1)), 40), '') END AS sitio
            FROM public.flash_bookings b
           WHERE b.created_by = CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
             AND b.source = 'particular'
             AND b.created_at > now() - interval '60 days'
           ORDER BY (b.professional_user_id = pro.user_id) DESC, b.created_at DESC LIMIT 1
        ) ev ON true
       WHERE NOT EXISTS (SELECT 1 FROM public.profiles s
                          WHERE s.user_id IN (cv.a, cv.b) AND COALESCE(s.is_seed_profile, false))
         AND NOT public.solicitud_cancelada(CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END, ev.fecha, ev.donde)
         -- Si lo último que escribió el cliente es un "no", ya no están hablando.
         AND NOT COALESCE((SELECT public.mensaje_es_un_no(m.content) FROM public.messages m
                            WHERE m.conversation_id = cv.id AND m.deleted_at IS NULL
                              AND m.sender_id = CASE WHEN cv.a = pro.user_id THEN cv.b ELSE cv.a END
                            ORDER BY m.created_at DESC LIMIT 1), false)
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

CREATE OR REPLACE FUNCTION public.movimiento_apunte(p_clave uuid, p_nivel text, p_servicio text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  b public.flash_bookings%ROWTYPE;
  r record;
  v_card text := COALESCE(public.movimiento_rol_servicio(p_servicio), NULLIF(trim(p_servicio), ''));
  v_rol text; v_si int; v_via int := 0; v_tengo boolean := false; v_mio_via boolean;
  v_fecha date; v_fecha_ok boolean; v_ab boolean; v_abierta boolean := false; v_alguna boolean := false;
  v_puede boolean := false;
  v_nombre text; v_ciudad text; v_zona text; v_q text; v_lat double precision; v_lng double precision; v_km double precision;
BEGIN
  SELECT * INTO b FROM public.flash_bookings WHERE id = p_clave AND source = 'particular';
  IF NOT FOUND THEN RETURN NULL; END IF;

  -- Cancelada por el cliente: cerrada para todos (1 ene 2027).
  IF public.solicitud_cancelada(b.created_by, b.event_date, b.event_location) THEN
    RETURN jsonb_build_object('abierta', false, 'puede', false, 'apuntado', false);
  END IF;

  IF b.event_date ~ '^\d{4}-\d{2}-\d{2}$' THEN
    BEGIN v_fecha := b.event_date::date; EXCEPTION WHEN others THEN v_fecha := NULL; END;
  END IF;
  v_fecha_ok := v_fecha IS NULL OR v_fecha >= (now() AT TIME ZONE 'Europe/Madrid')::date;

  FOR r IN
    SELECT o.rol,
           count(*) FILTER (WHERE o.status IN ('disponible', 'confirmed', 'accepted', 'completed')) AS si,
           count(*) FILTER (WHERE o.via_movimiento) AS via,
           COALESCE(bool_or(o.professional_user_id = v_uid), false) AS tengo,
           min(o.created_at) AS desde
      FROM (
        SELECT g.*, CASE WHEN COALESCE(g.professional_role, 'general') = 'general'
                         THEN public.movimiento_rol_servicio(substring(g.event_description from '\[([^]]+)\][^[]*$'))
                         ELSE g.professional_role END AS rol
          FROM public.flash_bookings g
         WHERE g.source = 'particular' AND g.created_by = b.created_by
           AND g.event_date IS NOT DISTINCT FROM b.event_date
           AND g.event_location IS NOT DISTINCT FROM b.event_location
      ) o
     WHERE o.rol IS NOT NULL AND (v_card IS NULL OR o.rol = v_card)
     GROUP BY o.rol
  LOOP
    v_ab := r.desde < now() - interval '2 hours' AND r.desde > now() - interval '30 days'
            AND r.si < 5 AND r.via < 3 AND v_fecha_ok;
    v_alguna := v_alguna OR v_ab;
    IF v_rol IS NULL AND v_uid IS NOT NULL AND EXISTS (
         SELECT 1 FROM public.profiles pf
          WHERE pf.user_id = v_uid AND pf.validation_status = 'approved'
            AND COALESCE(pf.is_seed, false) = false AND COALESCE(pf.is_seed_profile, false) = false
            AND (pf.role = r.rol OR r.rol = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[]))
                 OR (r.rol = 'staff' AND (pf.role = 'camarero' OR 'camarero' = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[])))))) THEN
      v_rol := r.rol; v_si := r.si; v_via := r.via; v_tengo := r.tengo; v_abierta := v_ab;
    END IF;
  END LOOP;

  SELECT EXISTS (SELECT 1 FROM public.flash_bookings g
                  WHERE g.source = 'particular' AND g.created_by = b.created_by
                    AND g.event_date IS NOT DISTINCT FROM b.event_date
                    AND g.event_location IS NOT DISTINCT FROM b.event_location
                    AND g.professional_user_id = v_uid AND g.via_movimiento)
    INTO v_mio_via;

  v_tengo := v_tengo OR (v_uid IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.flash_bookings g
     WHERE g.source = 'particular' AND g.created_by = b.created_by
       AND g.event_date IS NOT DISTINCT FROM b.event_date
       AND g.event_location IS NOT DISTINCT FROM b.event_location
       AND g.professional_user_id = v_uid));

  IF v_rol IS NULL THEN
    RETURN jsonb_build_object('abierta', v_alguna, 'puede', false, 'apuntado', v_mio_via);
  END IF;

  IF v_abierta AND p_nivel = 'premium' AND NOT v_tengo AND NOT public.es_admin() THEN
    SELECT pf.display_name, pf.city_ref, pf.zone INTO v_nombre, v_ciudad, v_zona
      FROM public.profiles pf
     WHERE pf.user_id = v_uid AND pf.validation_status = 'approved'
       AND COALESCE(pf.is_seed, false) = false AND COALESCE(pf.is_seed_profile, false) = false
       AND (pf.role = v_rol OR v_rol = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[]))
            OR (v_rol = 'staff' AND (pf.role = 'camarero' OR 'camarero' = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[])))))
     ORDER BY pf.is_primary DESC NULLS LAST, pf.created_at
     LIMIT 1;
    v_q := lower(COALESCE(b.event_location, ''));
    v_puede := length(v_q) >= 3 AND EXISTS (
      SELECT 1 FROM unnest(ARRAY[v_ciudad, v_zona]) c
       WHERE c IS NOT NULL
         AND (position(v_q in lower(c)) > 0 OR (length(v_q) > 3 AND length(c) > 2 AND position(lower(c) in v_q) > 0)));
    IF NOT v_puede THEN
      SELECT g.lat, g.lng INTO v_lat, v_lng FROM public.geo_lugares g
       WHERE g.clave = public.movimiento_clave_lugar(b.event_location) AND g.lat IS NOT NULL AND g.lng IS NOT NULL;
      IF v_lat IS NOT NULL THEN
        SELECT min(2 * 6371 * asin(sqrt(power(sin(radians(g.lat - v_lat) / 2), 2)
                 + cos(radians(v_lat)) * cos(radians(g.lat)) * power(sin(radians(g.lng - v_lng) / 2), 2))))
          INTO v_km
          FROM public.geo_lugares g
         WHERE g.lat IS NOT NULL AND g.lng IS NOT NULL
           AND g.clave IN (public.movimiento_clave_lugar(v_ciudad), public.movimiento_clave_lugar(v_zona));
        v_puede := v_km IS NOT NULL AND v_km <= 150;
      END IF;
    END IF;
  END IF;

  RETURN jsonb_build_object('abierta', v_abierta, 'puede', v_puede, 'apuntado', v_mio_via,
    'plazas', greatest(3 - v_via, 0), 'si', v_si, '_rol', v_rol, '_nombre', v_nombre);
END;
$function$;

CREATE OR REPLACE FUNCTION public.movimiento_apuntarme(p_clave uuid, p_servicio text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  b public.flash_bookings%ROWTYPE;
  e jsonb;
  v_id uuid;
  v_desc text;
  v_admin uuid;
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  SELECT * INTO b FROM public.flash_bookings WHERE id = p_clave AND source = 'particular';
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'motivo', 'no_existe'); END IF;

  PERFORM pg_advisory_xact_lock(hashtext('movimiento_apunte|' || b.created_by::text || '|'
    || COALESCE(b.event_date, '') || '|' || COALESCE(b.event_location, '')));

  IF public.solicitud_cancelada(b.created_by, b.event_date, b.event_location) THEN
    RETURN jsonb_build_object('ok', false, 'motivo', 'cerrada');
  END IF;

  e := public.movimiento_apunte(p_clave, public.movimiento_nivel(), p_servicio);
  IF e IS NULL OR NOT COALESCE((e->>'puede')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'motivo', CASE
      WHEN COALESCE((e->>'apuntado')::boolean, false) THEN 'ya_apuntado'
      WHEN COALESCE((e->>'plazas')::int, 0) = 0 THEN 'sin_plazas'
      WHEN NOT COALESCE((e->>'abierta')::boolean, false) THEN 'cerrada'
      ELSE 'no_puedes' END);
  END IF;

  -- Las solicitudes sin nadie a quien mandarlas ('general') guardan otra descripción:
  -- se pasa al formato del reparto para que Solicitudes la lea igual.
  v_desc := b.event_description;
  IF b.professional_role = 'general' AND v_desc ~ '\[Particular\] \[[^]]+\] \[[^]]+\]' THEN
    v_desc := COALESCE(substring(v_desc from '^(.*?)\[Particular\]'), '')
      || 'Cliente particular que busca ' || lower(substring(v_desc from '\[Particular\] \[[^]]+\] \[([^]]+)\]'))
      || ' para un evento de tipo ' || substring(v_desc from '\[Particular\] \[([^]]+)\]') || '.'
      || COALESCE(' ' || NULLIF(trim(substring(v_desc from '\[Particular\] \[[^]]+\] \[[^]]+\](.*)$')), '') || '.', '');
  END IF;

  PERFORM set_config('xpeak.via_movimiento', '1', true);
  INSERT INTO public.flash_bookings (professional_name, professional_role, professional_user_id,
      requester_name, requester_contact, event_date, event_location, event_description,
      status, created_by, source)
  VALUES (COALESCE(NULLIF(e->>'_nombre', ''), 'Profesional'), e->>'_rol', auth.uid(),
      b.requester_name, b.requester_contact, b.event_date, b.event_location, v_desc,
      'pending', b.created_by, 'particular')
  RETURNING id INTO v_id;
  PERFORM set_config('xpeak.via_movimiento', '', true);

  FOR v_admin IN SELECT ur.user_id FROM public.user_roles ur WHERE ur.role::text = 'admin' LOOP
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (v_admin, 'admin_booking', 'Apuntado desde Movimiento reciente',
      COALESCE(NULLIF(e->>'_nombre', ''), 'Un profesional') || ' se ha apuntado a la solicitud de '
        || COALESCE(NULLIF(trim(b.requester_name), ''), 'un cliente') || COALESCE(' en ' || NULLIF(trim(b.event_location), ''), ''),
      '/dashboard?view=admin');
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'id', v_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.actividad_reciente_resumen()
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n integer;
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  SELECT count(*) INTO n FROM (
    SELECT 1 FROM public.flash_bookings b
     WHERE b.source = 'particular'
       AND COALESCE(b.es_autorregistro, false) = false
       AND b.created_by IS DISTINCT FROM b.professional_user_id
       AND b.created_at > now() - interval '30 days'
       AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = b.created_by AND ur.role::text = 'admin')
       AND NOT public.solicitud_cancelada(b.created_by, b.event_date, b.event_location)
     GROUP BY b.created_by, b.event_date, b.event_location
  ) q;
  RETURN n;
END;
$function$;
