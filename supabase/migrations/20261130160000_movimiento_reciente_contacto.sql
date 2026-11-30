-- 30 nov 2026: Movimiento reciente
-- 1) Las solicitudes que no llegaron a ningún profesional (lead general) no
--    salían: la boda de Benicàssim no apareció hasta repartirla a mano.
-- 2) Nueva fila 'contacto': cliente u organizador y profesional ya se han
--    escrito los dos por el chat ("Contacto cerrado por ambas partes"). Sin nombres ni contacto.
-- 3) Columna 'detalle' (solo solicitudes): lo que pide el cliente, sin nombre
--    ni contacto, para la tarjeta "Ver qué piden". Va en una función nueva (_v2)
--    para no cambiar la que usa la web ya publicada.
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
       AND b.oculta_admin_at IS NULL
       AND b.created_by IS DISTINCT FROM b.professional_user_id
       AND b.created_at > now() - interval '14 days'
       AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                        WHERE ur.user_id = b.created_by AND ur.role::text = 'admin')
  )
  SELECT x.tipo, x.servicio, x.lugar, x.creado, x.detalle
    FROM (
      SELECT 'solicitud'::text AS tipo,
             COALESCE(min(fb.professional_role) FILTER (WHERE fb.professional_role <> 'general'),
                      min(substring(fb.event_description from '\[([^]]+)\][^[]*$'))) AS servicio,
             min(fb.sitio) AS lugar,
             min(fb.created_at) AS creado,
             jsonb_strip_nulls(jsonb_build_object(
               'fecha', min(fb.event_date),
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
      SELECT 'contacto'::text, pro.role, NULLIF(left(trim(pro.city_ref), 40), ''), cv.ultimo, NULL::jsonb
        FROM (
          SELECT c.id, c.participant_a AS a, c.participant_b AS b, max(m.created_at) AS ultimo
            FROM public.conversations c
            JOIN public.messages m ON m.conversation_id = c.id AND m.deleted_at IS NULL
           WHERE c.participant_a <> c.participant_b
             AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                              WHERE ur.role::text = 'admin' AND ur.user_id IN (c.participant_a, c.participant_b))
           GROUP BY c.id
          HAVING count(DISTINCT m.sender_id) >= 2 AND max(m.created_at) > now() - interval '14 days'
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
       WHERE er.created_at > now() - interval '14 days'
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
