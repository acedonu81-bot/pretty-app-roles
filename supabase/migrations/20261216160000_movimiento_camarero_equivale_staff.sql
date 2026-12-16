-- 16 dic 2026: el rol antiguo 'camarero' equivale a 'staff' ("Camareros") en Movimiento reciente.
-- Sin esto, un perfil 'camarero' no podía apuntarse a solicitudes de camareros (la tarjeta pide
-- 'staff'). Solo cambia la comparación de rol; el resto de movimiento_apunte queda igual.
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
