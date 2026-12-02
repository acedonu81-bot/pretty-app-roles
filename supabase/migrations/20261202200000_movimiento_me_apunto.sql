-- 2 dic 2026: "Me apunto" en Movimiento reciente para Premium
-- (docs/superpowers/specs/2026-12-02-movimiento-me-apunto-design.md).
-- Una solicitud de particular con menos de 5 "Sí, puedo" pasadas 2 horas (que el cliente acabe
-- con 5 opciones, como el reparto) se abre a los
-- Premium de su oficio y su zona (150 km), hasta 3. Apuntarse crea su fila de la
-- solicitud como si le hubiera llegado en el reparto: desde Solicitudes dice que puede con
-- precio y el cliente lo recibe en la comparativa de siempre.

-- 1. Marca de la fila. Solo puede valer true si la inserta movimiento_apuntarme (marca de
--    sesión xpeak.via_movimiento, que no se puede poner desde la API).
ALTER TABLE public.flash_bookings ADD COLUMN IF NOT EXISTS via_movimiento boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.flash_bookings.via_movimiento IS 'Se apuntó un Premium desde Movimiento reciente (no le llegó en el reparto).';

CREATE OR REPLACE FUNCTION public.flash_bookings_via_movimiento()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.via_movimiento := COALESCE(current_setting('xpeak.via_movimiento', true), '') = '1';
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS flash_bookings_via_movimiento ON public.flash_bookings;
CREATE TRIGGER flash_bookings_via_movimiento BEFORE INSERT ON public.flash_bookings
  FOR EACH ROW EXECUTE FUNCTION public.flash_bookings_via_movimiento();

-- 2. Con la marca no saltan: la validación de solicitudes nuevas (pediría perfil de
--    organizador al profesional), el aviso de "Nueva solicitud" al profesional (lo acaba de
--    pedir él), el push, y el "te ha escrito" al cliente (no le ha escrito nadie).
DROP TRIGGER IF EXISTS flash_bookings_exige_datos ON public.flash_bookings;
CREATE TRIGGER flash_bookings_exige_datos BEFORE INSERT ON public.flash_bookings FOR EACH ROW
  WHEN (current_setting('xpeak.via_movimiento', true) IS DISTINCT FROM '1')
  EXECUTE FUNCTION public.flash_bookings_exige_datos();
DROP TRIGGER IF EXISTS notify_new_flash_booking_trigger ON public.flash_bookings;
CREATE TRIGGER notify_new_flash_booking_trigger AFTER INSERT ON public.flash_bookings FOR EACH ROW
  WHEN (new.source IS DISTINCT FROM 'chat' AND current_setting('xpeak.via_movimiento', true) IS DISTINCT FROM '1')
  EXECUTE FUNCTION public.notify_new_flash_booking();
DROP TRIGGER IF EXISTS trg_flash_booking_reply_notification ON public.flash_bookings;
CREATE TRIGGER trg_flash_booking_reply_notification AFTER INSERT ON public.flash_bookings FOR EACH ROW
  WHEN (new.source IS DISTINCT FROM 'chat' AND current_setting('xpeak.via_movimiento', true) IS DISTINCT FROM '1')
  EXECUTE FUNCTION public.notify_flash_booking_reply_message();
DROP TRIGGER IF EXISTS trg_push_nueva_reserva_flash ON public.flash_bookings;
CREATE TRIGGER trg_push_nueva_reserva_flash AFTER INSERT ON public.flash_bookings FOR EACH ROW
  WHEN (new.source IS DISTINCT FROM 'chat' AND current_setting('xpeak.via_movimiento', true) IS DISTINCT FROM '1')
  EXECUTE FUNCTION public.push_nueva_reserva_flash();

-- 3. Ayudas. Misma clave de lugar que claveLugar() de supabase/functions/_shared/repartoCercania.ts
--    (tabla geo_lugares) y mismo oficio que ROLES_POR_SERVICIO de particular-solicitud.
CREATE OR REPLACE FUNCTION public.movimiento_clave_lugar(s text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT trim(regexp_replace(regexp_replace(regexp_replace(
    translate(lower(COALESCE(s, '')), 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc'),
    '\(.*?\)', '', 'g'), '[^a-z0-9 ]+', ' ', 'g'), '\s+', ' ', 'g'));
$$;

CREATE OR REPLACE FUNCTION public.movimiento_rol_servicio(s text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE trim(COALESCE(s, ''))
    WHEN 'DJ' THEN 'dj'
    WHEN 'Disco móvil' THEN 'disco-movil'
    WHEN 'Música en directo' THEN 'grupo-musical'
    WHEN 'Fotógrafo / vídeo' THEN 'media'
    WHEN 'Camareros' THEN 'staff'
    WHEN 'Catering' THEN 'catering'
    WHEN 'Camareros / catering' THEN 'catering'
    WHEN 'Food truck' THEN 'food-truck'
    WHEN 'Animación' THEN 'animador'
    WHEN 'Azafatas' THEN 'azafata'
    WHEN 'Limpieza' THEN 'limpieza'
    WHEN 'Alquiler de equipo' THEN 'alquiler'
  END;
$$;

-- 4. movimiento_filas: igual que en 20261202160000, con la clave de la solicitud en detalle.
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

-- 5. Estado de "Me apunto" de una solicitud para quien pregunta. Interna.
--    {abierta, puede, apuntado, plazas, si, _rol, _nombre}; _rol y _nombre no salen al navegador.
--    Se cuenta POR OFICIO: un cliente que pide DJ y disco móvil tiene dos solicitudes
--    (los "Sí, puedo" de los DJs no cierran la de disco móvil). Para un profesional cuenta
--    la de su oficio. Solo se mira el oficio que enseña la tarjeta (p_servicio): una
--    tarjeta "DJ" no sale abierta por su parte de disco móvil.
CREATE OR REPLACE FUNCTION public.movimiento_apunte(p_clave uuid, p_nivel text, p_servicio text)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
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
        -- 'general' = no se repartió a nadie: el oficio sale de la etiqueta del servicio.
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
            AND (pf.role = r.rol OR r.rol = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[])))) THEN
      v_rol := r.rol; v_si := r.si; v_via := r.via; v_tengo := r.tengo; v_abierta := v_ab;
    END IF;
  END LOOP;

  SELECT EXISTS (SELECT 1 FROM public.flash_bookings g
                  WHERE g.source = 'particular' AND g.created_by = b.created_by
                    AND g.event_date IS NOT DISTINCT FROM b.event_date
                    AND g.event_location IS NOT DISTINCT FROM b.event_location
                    AND g.professional_user_id = v_uid AND g.via_movimiento)
    INTO v_mio_via;

  IF v_rol IS NULL THEN
    -- No es su oficio (o no es profesional): solo si está abierta.
    RETURN jsonb_build_object('abierta', v_alguna, 'puede', false, 'apuntado', v_mio_via);
  END IF;

  IF v_abierta AND p_nivel = 'premium' AND NOT v_tengo AND NOT public.es_admin() THEN
    SELECT pf.display_name, pf.city_ref, pf.zone INTO v_nombre, v_ciudad, v_zona
      FROM public.profiles pf
     WHERE pf.user_id = v_uid AND pf.validation_status = 'approved'
       AND COALESCE(pf.is_seed, false) = false AND COALESCE(pf.is_seed_profile, false) = false
       AND (pf.role = v_rol OR v_rol = ANY(COALESCE(pf.roles::text[], ARRAY[]::text[])))
     ORDER BY pf.is_primary DESC NULLS LAST, pf.created_at
     LIMIT 1;
    -- Misma ciudad (texto, como coincide() del reparto) o a menos de 150 km.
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
$$;
DROP FUNCTION IF EXISTS public.movimiento_apunte(uuid, text);
REVOKE ALL ON FUNCTION public.movimiento_apunte(uuid, text, text) FROM PUBLIC, anon, authenticated;

-- 6. Página: igual que en 20261202180000, sin la clave en detalle y con la columna apunte.
--    Profesional y base solo saben si está abierta (el número de "Sí, puedo" es de Premium).
DROP FUNCTION IF EXISTS public.movimiento_reciente_pagina();
CREATE FUNCTION public.movimiento_reciente_pagina()
RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamptz, detalle jsonb, oculto text[], muestra boolean, apunte jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_nivel text;
  v_quitar text[];
  v_sim text[];
  v_simulado text;
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  v_nivel := public.movimiento_nivel();
  -- "Ver como" del admin (20261202180000) solo si esa migración está aplicada.
  IF to_regprocedure('public.admin_ver_como_get()') IS NOT NULL THEN
    EXECUTE 'SELECT public.admin_ver_como_get()' INTO v_simulado;
  END IF;
  v_sim := CASE WHEN v_simulado IS NOT NULL THEN ARRAY['quien'] ELSE ARRAY[]::text[] END;
  v_quitar := v_sim || CASE v_nivel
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
         CASE WHEN es_muestra THEN f.detalle - v_sim - 'clave' ELSE f.detalle - v_quitar - 'clave' END,
         CASE WHEN es_muestra THEN ARRAY[]::text[]
              ELSE ARRAY(SELECT k FROM unnest(v_quitar) k WHERE f.detalle ? k AND k <> 'quien') END,
         es_muestra,
         CASE WHEN a.e IS NULL THEN NULL
              WHEN v_nivel <> 'premium' THEN jsonb_build_object('abierta', a.e->'abierta')
              WHEN (a.e->>'puede')::boolean THEN (a.e - '_rol' - '_nombre') || jsonb_build_object('clave', f.detalle->>'clave')
              ELSE a.e - '_rol' - '_nombre' END
    FROM f
    CROSS JOIN mu
    CROSS JOIN LATERAL (SELECT COALESCE(v_nivel = 'profesional' AND f.pos = mu.pos, false) AS es_muestra) x
    LEFT JOIN LATERAL (
      SELECT CASE WHEN f.tipo IN ('solicitud', 'contacto') AND f.detalle ? 'clave'
                  THEN public.movimiento_apunte((f.detalle->>'clave')::uuid, v_nivel, f.servicio) END AS e
    ) a ON true
   ORDER BY f.creado DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_reciente_pagina() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_reciente_pagina() TO authenticated;

-- 7. Apuntarse. Revalida todo con un bloqueo por solicitud: con 1 plaza y dos clics a la
--    vez entra uno. {ok: true, id} o {ok: false, motivo}.
DROP FUNCTION IF EXISTS public.movimiento_apuntarme(uuid);
CREATE OR REPLACE FUNCTION public.movimiento_apuntarme(p_clave uuid, p_servicio text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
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
$$;
REVOKE ALL ON FUNCTION public.movimiento_apuntarme(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_apuntarme(uuid, text) TO authenticated;
