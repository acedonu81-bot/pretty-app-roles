-- "CONTRATADO" en Conversaciones (9 dic 2026): antes se marcaba si cualquiera de
-- los dos participantes tenía una contratación en cualquier evento, así que
-- Gonzalo DJ <-> Alejandra salía contratado por un bolo de Gonzalo con otro cliente.
-- Ahora solo cuenta si la contratación es de ESA pareja: el profesional es uno
-- y el cliente de la solicitud es el otro.
CREATE OR REPLACE FUNCTION public.admin_resumen_conversaciones()
 RETURNS TABLE(conversation_id uuid, participante_a text, participante_b text, total_mensajes bigint, ultimo_mensaje timestamp with time zone, contratado boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    c.id,
    COALESCE(pa.display_name, 'Usuario'),
    COALESCE(pb.display_name, 'Usuario'),
    count(m.id),
    max(m.created_at),
    EXISTS (
      SELECT 1
        FROM public.event_request_responses er
        JOIN public.event_requests r ON r.id = er.request_id
       WHERE er.hired_at IS NOT NULL
         AND ((er.professional_user_id = c.participant_a AND r.client_user_id = c.participant_b::text)
           OR (er.professional_user_id = c.participant_b AND r.client_user_id = c.participant_a::text))
    )
  FROM public.conversations c
  LEFT JOIN public.messages m ON m.conversation_id = c.id AND m.deleted_at IS NULL
  LEFT JOIN public.profiles pa ON pa.user_id = c.participant_a
  LEFT JOIN public.profiles pb ON pb.user_id = c.participant_b
  WHERE public.es_admin()
  GROUP BY c.id, pa.display_name, pb.display_name, c.participant_a, c.participant_b
  HAVING count(m.id) > 0
  ORDER BY max(m.created_at) DESC
  LIMIT 100;
$function$;
