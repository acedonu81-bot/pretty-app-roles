-- 30 nov 2026: privacidad en Movimiento reciente. La fecha exacta pasa a mes y año,
-- y la ciudad solo se muestra si es grande; si es pequeña sale "Cerca de <ciudad grande>"
-- (a 60 km o menos) o nada. Así una solicitud no identifica a una pareja en un pueblo.

CREATE OR REPLACE FUNCTION public.mes_publico(d text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN d ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
    (ARRAY['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[substr(d,6,2)::int] || ' de ' || substr(d,1,4)
  ELSE NULL END
$$;

CREATE OR REPLACE FUNCTION public.lugar_publico(p text) RETURNS text
LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  WITH n AS (
    SELECT trim(lower(translate(split_part(coalesce(p,''), ',', 1), 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'))) AS k
  ),
  grandes(k, nombre) AS (VALUES ('madrid','Madrid'),('barcelona','Barcelona'),('valencia','Valencia'),('sevilla','Sevilla'),('zaragoza','Zaragoza'),('malaga','Málaga'),('murcia','Murcia'),('palma','Palma'),('las palmas de gran canaria','Las Palmas de Gran Canaria'),('bilbao','Bilbao'),('alicante','Alicante'),('cordoba','Córdoba'),('valladolid','Valladolid'),('vigo','Vigo'),('gijon','Gijón'),('a coruna','A Coruña'),('granada','Granada'),('vitoria','Vitoria-Gasteiz'),('elche','Elche'),('oviedo','Oviedo'),('santa cruz de tenerife','Santa Cruz de Tenerife'),('pamplona','Pamplona'),('almeria','Almería'),('san sebastian','San Sebastián'),('burgos','Burgos'),('santander','Santander'),('castellon de la plana','Castellón de la Plana'),('albacete','Albacete'),('logrono','Logroño'),('badajoz','Badajoz'),('salamanca','Salamanca'),('huelva','Huelva'),('marbella','Marbella'),('leon','León'),('tarragona','Tarragona'),('cadiz','Cádiz'),('jaen','Jaén'),('ourense','Ourense'),('lugo','Lugo'),('girona','Girona'),('caceres','Cáceres'),('lleida','Lleida'),('toledo','Toledo'),('guadalajara','Guadalajara'),('alcala de henares','Alcalá de Henares'),('getafe','Getafe'),('leganes','Leganés'),('alcorcon','Alcorcón'),('mostoles','Móstoles'),('fuenlabrada','Fuenlabrada'),('torrejon de ardoz','Torrejón de Ardoz')),
  exacta AS (SELECT g.nombre FROM grandes g JOIN n ON n.k = g.k),
  cerca AS (
    SELECT 'Cerca de ' || g.nombre AS nombre
      FROM n
      JOIN geo_lugares o ON o.clave = n.k
      CROSS JOIN grandes g
      JOIN geo_lugares gl ON gl.clave = g.k
     WHERE 111.2 * sqrt(power(o.lat - gl.lat, 2) + power((o.lng - gl.lng) * cos(radians(o.lat)), 2)) <= 60
     ORDER BY 111.2 * sqrt(power(o.lat - gl.lat, 2) + power((o.lng - gl.lng) * cos(radians(o.lat)), 2))
     LIMIT 1
  )
  SELECT COALESCE((SELECT nombre FROM exacta), (SELECT nombre FROM cerca))
$$;
GRANT EXECUTE ON FUNCTION public.mes_publico(text), public.lugar_publico(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.actividad_reciente_panel_v2()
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
  SELECT x.tipo, x.servicio, x.lugar, x.creado, x.detalle
    FROM (
      SELECT 'solicitud'::text AS tipo,
             COALESCE(min(fb.professional_role) FILTER (WHERE fb.professional_role <> 'general'),
                      min(substring(fb.event_description from '\[([^]]+)\][^[]*$'))) AS servicio,
             public.lugar_publico(min(fb.sitio)) AS lugar,
             min(fb.created_at) AS creado,
             jsonb_strip_nulls(jsonb_build_object(
               'fecha', public.mes_publico(min(fb.event_date)),
               'personas', min(substring(fb.event_description from '\[Personas: ([^]]+)\]')),
               'horario', min(substring(fb.event_description from '\[Horario: ([^]]+)\]')),
               'musica', min(substring(fb.event_description from '\[Música: ([^]]+)\]')),
               'evento', COALESCE(min(substring(fb.event_description from 'evento de tipo ([^.]+)\.')),
                                  min(substring(fb.event_description from '\[Particular\] \[([^]]+)\]')))
             )) AS detalle
        FROM fb
       GROUP BY fb.created_by, fb.event_date, fb.event_location
      UNION ALL
      -- Cliente u organizador y profesional ya se han escrito los dos.
      SELECT 'contacto'::text, pro.role, public.lugar_publico(left(trim(pro.city_ref), 40)), cv.ultimo, NULL::jsonb
        FROM (
          SELECT c.id, c.participant_a AS a, c.participant_b AS b, max(m.created_at) AS ultimo
            FROM public.conversations c
            JOIN public.messages m ON m.conversation_id = c.id AND m.deleted_at IS NULL
           WHERE c.participant_a <> c.participant_b
             AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                              WHERE ur.role::text = 'admin' AND ur.user_id IN (c.participant_a, c.participant_b))
           GROUP BY c.id
          HAVING count(DISTINCT m.sender_id) >= 2 AND max(m.created_at) > now() - interval '30 days'
        ) cv
        JOIN LATERAL (
          SELECT p.role, p.city_ref FROM public.profiles p
           WHERE p.user_id IN (cv.a, cv.b)
             AND p.validation_status = 'approved'
             AND COALESCE(p.is_seed_profile, false) = false AND COALESCE(p.is_seed, false) = false
             AND p.role NOT IN ('empresario', 'pending', 'particular', 'organizador', 'admin')
           ORDER BY p.created_at LIMIT 1
        ) pro ON true
       WHERE NOT EXISTS (SELECT 1 FROM public.profiles s
                          WHERE s.user_id IN (cv.a, cv.b) AND COALESCE(s.is_seed_profile, false))
      UNION ALL
      SELECT 'oferta'::text,
             COALESCE(er.roles_needed[1], er.event_type),
             NULLIF(trim(er.city), ''),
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
   LIMIT 5;
END;
$function$;
REVOKE ALL ON FUNCTION public.actividad_reciente_panel_v2() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.actividad_reciente_panel_v2() TO authenticated, service_role;
