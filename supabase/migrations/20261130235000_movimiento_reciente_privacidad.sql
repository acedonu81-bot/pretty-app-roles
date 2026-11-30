-- 30 nov 2026: privacidad en Movimiento reciente. La fecha exacta pasa a mes y año,
-- y la ciudad solo se muestra si es grande; si es pequeña sale "Cerca de <ciudad grande>"
-- (la más cercana, a 120 km o menos) o nada. Así una solicitud no identifica a una pareja en un pueblo.

INSERT INTO public.geo_lugares (clave, lat, lng, fuente) VALUES ('casares', 36.4458, -5.2711, 'manual') ON CONFLICT (clave) DO NOTHING;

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
  grandes(k, nombre, lat, lng) AS (VALUES ('madrid','Madrid',40.4168,-3.7038),('barcelona','Barcelona',41.3874,2.1686),('valencia','Valencia',39.4699,-0.3763),('sevilla','Sevilla',37.3891,-5.9845),('zaragoza','Zaragoza',41.6488,-0.8891),('malaga','Málaga',36.7213,-4.4214),('murcia','Murcia',37.9922,-1.1307),('palma','Palma',39.5696,2.6502),('las palmas de gran canaria','Las Palmas de Gran Canaria',28.1235,-15.4363),('bilbao','Bilbao',43.263,-2.935),('alicante','Alicante',38.3452,-0.481),('cordoba','Córdoba',37.8882,-4.7794),('valladolid','Valladolid',41.6523,-4.7245),('vigo','Vigo',42.2406,-8.7207),('gijon','Gijón',43.5322,-5.6611),('a coruna','A Coruña',43.3623,-8.4115),('granada','Granada',37.1773,-3.5986),('vitoria','Vitoria-Gasteiz',42.8467,-2.6716),('elche','Elche',38.2699,-0.7126),('oviedo','Oviedo',43.3614,-5.8593),('santa cruz de tenerife','Santa Cruz de Tenerife',28.4636,-16.2518),('pamplona','Pamplona',42.8125,-1.6458),('almeria','Almería',36.834,-2.4637),('san sebastian','San Sebastián',43.3183,-1.9812),('burgos','Burgos',42.3439,-3.6969),('santander','Santander',43.4623,-3.81),('castellon de la plana','Castellón de la Plana',39.9864,-0.0513),('albacete','Albacete',38.9943,-1.8585),('logrono','Logroño',42.4627,-2.445),('badajoz','Badajoz',38.8794,-6.9707),('salamanca','Salamanca',40.9701,-5.6635),('huelva','Huelva',37.2614,-6.9447),('marbella','Marbella',36.5101,-4.8825),('leon','León',42.5987,-5.5671),('tarragona','Tarragona',41.1189,1.2445),('cadiz','Cádiz',36.5271,-6.2886),('jaen','Jaén',37.7796,-3.7849),('ourense','Ourense',42.3358,-7.8639),('lugo','Lugo',43.0097,-7.5568),('girona','Girona',41.9794,2.8214),('caceres','Cáceres',39.4753,-6.3724),('lleida','Lleida',41.6176,0.62),('toledo','Toledo',39.8628,-4.0273),('guadalajara','Guadalajara',40.6333,-3.1667),('alcala de henares','Alcalá de Henares',40.482,-3.364),('getafe','Getafe',40.3083,-3.7327),('leganes','Leganés',40.3272,-3.7635),('alcorcon','Alcorcón',40.3458,-3.8249),('mostoles','Móstoles',40.3223,-3.8649),('fuenlabrada','Fuenlabrada',40.2842,-3.7942),('torrejon de ardoz','Torrejón de Ardoz',40.4607,-3.4698)),
  exacta AS (SELECT g.nombre FROM grandes g JOIN n ON n.k = g.k),
  cerca AS (
    SELECT 'Cerca de ' || g.nombre AS nombre
      FROM n
      JOIN geo_lugares o ON o.clave = n.k
      CROSS JOIN grandes g
     WHERE 111.2 * sqrt(power(o.lat - g.lat, 2) + power((o.lng - g.lng) * cos(radians(o.lat)), 2)) <= 120
     ORDER BY 111.2 * sqrt(power(o.lat - g.lat, 2) + power((o.lng - g.lng) * cos(radians(o.lat)), 2))
     LIMIT 1
  )
  SELECT COALESCE((SELECT nombre FROM exacta), (SELECT nombre FROM cerca))
$$;
GRANT EXECUTE ON FUNCTION public.mes_publico(text), public.lugar_publico(text) TO authenticated, service_role;

-- Texto libre del cliente: recortado y sin nada que parezca contacto (correo, enlace, teléfono).
CREATE OR REPLACE FUNCTION public.texto_publico(t text, n integer) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN t IS NULL THEN NULL
    WHEN t ~* '(@|https?:|www\.|\.com|\.es|[0-9]{6,}|[0-9]{3}[ .-][0-9]{3}[ .-][0-9]{3})' THEN NULL
    ELSE left(trim(t), n)
  END
$$;
GRANT EXECUTE ON FUNCTION public.texto_publico(text, integer) TO authenticated, service_role;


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
               'personas', public.texto_publico(min(substring(fb.event_description from '\[Personas: ([^]]+)\]')), 30),
               'horario', public.texto_publico(min(substring(fb.event_description from '\[Horario: ([^]]+)\]')), 30),
               'musica', public.texto_publico(min(substring(fb.event_description from '\[Música: ([^]]+)\]')), 160),
               'evento', public.texto_publico(COALESCE(min(substring(fb.event_description from 'evento de tipo ([^.]+)\.')),
                                  min(substring(fb.event_description from '\[Particular\] \[([^]]+)\]'))), 40)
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
   LIMIT 5;
END;
$function$;
REVOKE ALL ON FUNCTION public.actividad_reciente_panel_v2() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.actividad_reciente_panel_v2() TO authenticated, service_role;

-- Revisión de seguridad: ciudad de las ofertas filtrada igual que las solicitudes; textos libres recortados y sin contacto.
