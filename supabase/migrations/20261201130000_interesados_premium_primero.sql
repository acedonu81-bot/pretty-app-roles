-- 1 dic 2026 (Daniel): Premium sale el primero en la lista de interesados que ve el
-- organizador. Misma función que 20261122140000, solo cambia el ORDER BY: tras
-- contratados/elegidos, primero los de plan Premium (business y tiers antiguos).
CREATE OR REPLACE FUNCTION public.interesados_en_oferta(p_request_id uuid)
 RETURNS TABLE(id uuid, professional_user_id uuid, nombre text, foto text, mensaje text, slot_id uuid, chosen_at timestamp with time zone, hired_at timestamp with time zone, completitud integer, created_at timestamp with time zone, precio numeric, disponibilidad text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT er.id, er.professional_user_id,
         COALESCE(NULLIF(trim(p.display_name), ''), 'Profesional'),
         p.photo_url, er.message, er.slot_id, er.chosen_at, er.hired_at,
         public.perfil_completitud(er.professional_user_id),
         er.created_at,
         er.precio,
         public.disponibilidad_para_fechas(
           er.professional_user_id,
           CASE
             WHEN r.event_dates IS NOT NULL AND cardinality(r.event_dates) > 0 THEN r.event_dates
             WHEN r.event_date ~ '^\d{4}-\d{2}-\d{2}$' THEN ARRAY[r.event_date::date]
             ELSE ARRAY[]::date[]
           END
         )
  FROM public.event_request_responses er
  JOIN public.event_requests r ON r.id = er.request_id
  LEFT JOIN public.profiles p ON p.user_id = er.professional_user_id
  WHERE er.request_id = p_request_id
    AND (r.client_user_id = auth.uid()::text OR public.es_admin())
  ORDER BY er.hired_at NULLS LAST,
           er.chosen_at NULLS LAST,
           (p.subscription_tier IN ('business', 'premium', 'agency', 'elite')) DESC NULLS LAST,
           public.perfil_completitud(er.professional_user_id) DESC,
           er.created_at ASC;
$function$;
