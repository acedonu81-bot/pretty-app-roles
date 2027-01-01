-- 1 ene 2027: "cancelada" tiene que querer decir que la canceló el cliente.
-- 1) Un acuerdo cerrado que luego se rompe (cancelar_acuerdo_chat, lo puede romper también el
--    profesional) deja la fila en cancelled: ahí el cliente puede seguir buscando, no se esconde.
CREATE OR REPLACE FUNCTION public.solicitud_cancelada(p_cliente uuid, p_fecha text, p_lugar text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE(bool_or(g.status = 'cancelled' AND g.relevada_at IS NULL), false)
     AND NOT COALESCE(bool_or(g.status IN ('pending', 'disponible', 'confirmed', 'accepted', 'completed', 'closed')
                              OR (g.status = 'cancelled' AND g.chat_message_id IS NOT NULL)), false)
    FROM public.flash_bookings g
   WHERE g.source = 'particular' AND g.created_by = p_cliente
     AND g.event_date IS NOT DISTINCT FROM p_fecha
     AND g.event_location IS NOT DISTINCT FROM p_lugar;
$$;
REVOKE ALL ON FUNCTION public.solicitud_cancelada(uuid, text, text) FROM PUBLIC, anon, authenticated;

-- 2) El profesional contesta "puedo" (disponible) o "no puedo" (rejected); la app nunca le deja
--    cancelar, y ahora la base de datos tampoco: así no puede esconder una solicitud a los demás.
DO $mig$
DECLARE
  v text := pg_get_functiondef('public.guarda_estado_flash_profesional()'::regprocedure);
  a text := E'    IF NEW.status = ''disponible'' AND OLD.status IS DISTINCT FROM ''disponible''\n       AND public.yo_necesito_plan_para(';
BEGIN
  IF (length(v) - length(replace(v, a, ''))) / length(a) <> 1 THEN
    RAISE EXCEPTION 'guarda_estado_flash_profesional ha cambiado: revisar a mano';
  END IF;
  EXECUTE replace(v, a, E'    IF NEW.status = ''cancelled'' AND OLD.status IS DISTINCT FROM ''cancelled'' THEN\n      RAISE EXCEPTION ''La solicitud solo la puede cancelar el cliente'';\n    END IF;\n' || a);
END
$mig$;
