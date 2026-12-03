-- Aviso de "Me apunto" para Premium (prototipo XDS, 3 dic 2026; score 75, banda
-- "validar"). Cuando una solicitud de particular se abre a Premium (2 h, menos de
-- 5 "Sí, puedo", ver 20261202200000_movimiento_me_apunto) se avisa por campana,
-- push y correo a los Premium que pueden apuntarse. Antes solo se enteraban
-- entrando en Movimiento reciente.
--
-- Mitigación de la ficha: 1 aviso por solicitud y persona, como mucho 3 al día,
-- solo de 9:00 a 22:00 (lo de la noche sale a las 9), sin datos del cliente
-- (lugar y mes con las mismas funciones de privacidad que Movimiento) y con
-- interruptor. Revisión el 2 ene 2027. Death Line: con 3 o más avisos en 30 días,
-- ningún "Me apunto" o un Premium que pide que paren.
--
-- Solo se avisa de solicitudes creadas DESPUÉS de encenderlo (interruptores.cambiado_at):
-- lo anterior ya está atendido a mano (Daniel, 3 dic 2026) y al volver a encenderlo
-- no se avisa de lo que entró mientras estaba apagado.
--
-- Apagar:   update public.interruptores set activo = false, cambiado_at = now() where clave = 'aviso_me_apunto';
-- Encender: update public.interruptores set activo = true,  cambiado_at = now() where clave = 'aviso_me_apunto';
-- Medir:    avisos_me_apunto (qué se avisó) cruzado con flash_bookings.via_movimiento (quién se apuntó).

-- 1. Interruptores de funciones (solo servidor y admin por SQL).
CREATE TABLE IF NOT EXISTS public.interruptores (
  clave text PRIMARY KEY,
  activo boolean NOT NULL DEFAULT true,
  nota text,
  cambiado_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.interruptores ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.interruptores FROM anon, authenticated;
INSERT INTO public.interruptores (clave, activo, nota)
VALUES ('aviso_me_apunto', true, 'Prototipo XDS 3 dic 2026. Revisar el 2 ene 2027 con la Death Line.')
ON CONFLICT (clave) DO NOTHING;

-- 2. Registro de avisos: evita repetir y sirve para medir.
CREATE TABLE IF NOT EXISTS public.avisos_me_apunto (
  clave uuid NOT NULL,          -- primera fila de la solicitud para ese oficio
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  oficio text NOT NULL,
  enviado_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (clave, user_id)
);
CREATE INDEX IF NOT EXISTS avisos_me_apunto_user_enviado_idx ON public.avisos_me_apunto (user_id, enviado_at);
ALTER TABLE public.avisos_me_apunto ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.avisos_me_apunto FROM anon, authenticated;

-- 3. Regla común de "Me apunto" (página, botón y aviso): igual que en
--    20261202200000 más la comprobación de que no esté ya en ese evento.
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

  -- 3 dic 2026: si ya está en este evento con este cliente, con el oficio que
  -- sea, no se le ofrece apuntarse ni se le avisa. Carmen pidió DJ y disco móvil
  -- para el mismo día y Alvany, que ya era su DJ, salía como "puedes apuntarte"
  -- al disco móvil en cuanto tuvo los dos oficios.
  v_tengo := v_tengo OR (v_uid IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.flash_bookings g
     WHERE g.source = 'particular' AND g.created_by = b.created_by
       AND g.event_date IS NOT DISTINCT FROM b.event_date
       AND g.event_location IS NOT DISTINCT FROM b.event_location
       AND g.professional_user_id = v_uid));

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
REVOKE ALL ON FUNCTION public.movimiento_apunte(uuid, text, text) FROM PUBLIC, anon, authenticated;

-- 4. El aviso. Para que salga justo cuando el Premium puede apuntarse (ni antes
--    ni después), pregunta a movimiento_apunte, la misma regla que pinta el
--    botón "Me apunto", como si lo pidiera ese Premium (claims de la sesión).
CREATE OR REPLACE FUNCTION public.avisar_me_apunto()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  g record;
  u record;
  e jsonb;
  v_hoy timestamptz;
  v_n integer := 0;
  v_secret text;
  v_anon text := 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk';
  v_servicio text;
  v_lugar text;
  v_mes text;
  v_evento text;
  v_cuerpo text;
  v_hora integer;
  v_desde timestamptz;
BEGIN
  SELECT cambiado_at INTO v_desde FROM public.interruptores WHERE clave = 'aviso_me_apunto' AND activo;
  IF v_desde IS NULL THEN
    RETURN 0;
  END IF;
  v_hora := extract(hour FROM now() AT TIME ZONE 'Europe/Madrid')::integer;
  IF v_hora < 9 OR v_hora >= 22 THEN
    RETURN 0;
  END IF;
  v_hoy := date_trunc('day', now() AT TIME ZONE 'Europe/Madrid') AT TIME ZONE 'Europe/Madrid';
  BEGIN
    SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret';
  EXCEPTION WHEN OTHERS THEN v_secret := NULL;
  END;

  FOR g IN
    SELECT (array_agg(b.id ORDER BY b.created_at, b.id))[1] AS clave,
           o.rol,
           min(b.event_date) AS fecha,
           min(b.event_location) AS lugar,
           min(b.event_description) AS descr
      FROM public.flash_bookings b
      CROSS JOIN LATERAL (
        SELECT CASE WHEN COALESCE(b.professional_role, 'general') = 'general'
                    THEN public.movimiento_rol_servicio(substring(b.event_description from '\[([^]]+)\][^[]*$'))
                    ELSE b.professional_role END AS rol
      ) o
     WHERE b.source = 'particular'
       AND b.created_at > now() - interval '30 days'
       AND COALESCE(b.es_autorregistro, false) = false
       AND b.created_by IS DISTINCT FROM b.professional_user_id
       AND o.rol IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = b.created_by AND ur.role::text = 'admin')
     GROUP BY b.created_by, b.event_date, b.event_location, o.rol
    HAVING min(b.created_at) < now() - interval '2 hours'
       AND min(b.created_at) >= v_desde   -- solo lo que entra después de encenderlo
  LOOP
    FOR u IN
      SELECT DISTINCT p.user_id
        FROM public.profiles p
       WHERE p.validation_status = 'approved'
         AND COALESCE(p.is_seed, false) = false AND COALESCE(p.is_seed_profile, false) = false
         AND (p.role = g.rol OR g.rol = ANY(COALESCE(p.roles::text[], ARRAY[]::text[])))
         AND public.es_premium(p.user_id)
         AND NOT EXISTS (SELECT 1 FROM public.avisos_me_apunto a WHERE a.clave = g.clave AND a.user_id = p.user_id)
         AND (SELECT count(*) FROM public.avisos_me_apunto a WHERE a.user_id = p.user_id AND a.enviado_at >= v_hoy) < 3
    LOOP
      PERFORM set_config('request.jwt.claims', json_build_object('sub', u.user_id, 'role', 'authenticated')::text, true);
      e := public.movimiento_apunte(g.clave, 'premium', g.rol);
      PERFORM set_config('request.jwt.claims', '', true);
      CONTINUE WHEN e IS NULL
        OR NOT COALESCE((e->>'abierta')::boolean, false)
        OR NOT COALESCE((e->>'puede')::boolean, false);

      INSERT INTO public.avisos_me_apunto (clave, user_id, oficio) VALUES (g.clave, u.user_id, g.rol)
      ON CONFLICT DO NOTHING;
      CONTINUE WHEN NOT FOUND;

      v_servicio := CASE g.rol
        WHEN 'dj' THEN 'DJ' WHEN 'disco-movil' THEN 'disco móvil' WHEN 'grupo-musical' THEN 'música en directo'
        WHEN 'media' THEN 'foto y vídeo' WHEN 'staff' THEN 'camareros' WHEN 'camarero' THEN 'camareros'
        WHEN 'catering' THEN 'catering' WHEN 'food-truck' THEN 'food truck' WHEN 'animador' THEN 'animación'
        WHEN 'azafata' THEN 'azafatas' WHEN 'limpieza' THEN 'limpieza' WHEN 'alquiler' THEN 'alquiler de equipo'
        ELSE g.rol END;
      v_lugar := public.lugar_publico(CASE WHEN g.lugar ~ '[0-9]' THEN NULL
                                          ELSE NULLIF(left(trim(split_part(g.lugar, ',', 1)), 40), '') END);
      v_mes := public.mes_publico(g.fecha);
      v_evento := public.texto_publico(substring(g.descr from 'evento de tipo ([^.]+)\.'), 40);
      v_cuerpo := 'Una solicitud de ' || v_servicio
        || CASE WHEN v_evento IS NOT NULL THEN ' para ' || lower(v_evento) ELSE '' END
        || CASE WHEN v_lugar IS NOT NULL THEN ' en ' || v_lugar ELSE '' END
        || CASE WHEN v_mes IS NOT NULL THEN ' (' || v_mes || ')' ELSE '' END
        || ' tiene pocas respuestas. Como Premium puedes apuntarte desde Movimiento reciente.';

      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (u.user_id, 'booking', 'Solicitud abierta a Premium: puedes apuntarte', v_cuerpo, '/dashboard?view=movimiento');

      IF v_secret IS NOT NULL THEN
        PERFORM net.http_post(
          url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
          headers := jsonb_build_object('Authorization', 'Bearer ' || v_anon, 'x-internal-secret', v_secret, 'Content-Type', 'application/json'),
          body := jsonb_build_object('user_id', u.user_id, 'title', 'Solicitud abierta a Premium',
            'body', v_cuerpo, 'url', '/dashboard?view=movimiento', 'tag', 'me-apunto-' || g.clave));
        PERFORM net.http_post(
          url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
          headers := jsonb_build_object('Authorization', 'Bearer ' || v_anon, 'x-internal-secret', v_secret, 'Content-Type', 'application/json'),
          body := jsonb_build_object('type', 'me_apunto_abierta', 'data', jsonb_build_object(
            'user_id', u.user_id, 'servicio', v_servicio, 'evento', v_evento, 'lugar', v_lugar, 'mes', v_mes,
            'si', COALESCE((e->>'si')::integer, 0), 'plazas', COALESCE((e->>'plazas')::integer, 0))));
      END IF;
      v_n := v_n + 1;
    END LOOP;
  END LOOP;
  RETURN v_n;
END;
$function$;
REVOKE ALL ON FUNCTION public.avisar_me_apunto() FROM PUBLIC, anon, authenticated;

-- 5. Cada 10 minutos (fuera de 9:00-22:00 no hace nada).
SELECT cron.schedule('xpeak-aviso-me-apunto', '*/10 * * * *', $$SELECT public.avisar_me_apunto()$$);
