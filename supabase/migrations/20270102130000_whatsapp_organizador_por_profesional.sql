-- Avisos al organizador de una oferta: uno por cada profesional (1 ene 2027, Daniel).
-- «Se ha apuntado» y «ya no puede» dicen ahora de quién son, y así la espera de 10 minutos
-- del WhatsApp cuenta por profesional (20270102120000). Además «se ha apuntado» solo llamaba a send-push si el
-- organizador tenía un móvil suscrito: sin él tampoco salía el WhatsApp. send-push ya no hace nada si no hay ninguno.
-- Se cambia solo cada línea sobre la función viva; si no está tal cual, la migración para.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.notify_event_request_response()'::regprocedure);
  n := replace(d, $q$'tag', 'respuesta-' || NEW.id)$q$, $q$'tag', 'respuesta-' || NEW.id, 'de', NEW.professional_user_id)$q$);
  IF n = d THEN RAISE EXCEPTION 'notify_event_request_response ha cambiado (de)'; END IF;
  d := n;
  n := replace(d, $q$IF v_secret IS NOT NULL AND EXISTS (SELECT 1 FROM public.push_subscriptions s WHERE s.user_id = v_owner) THEN$q$, 'IF v_secret IS NOT NULL THEN');
  IF n = d THEN RAISE EXCEPTION 'notify_event_request_response ha cambiado (push)'; END IF;
  n := replace(n, '-- Push, solo si el organizador tiene algún dispositivo suscrito.', '-- Push y WhatsApp: send-push mira lo que tiene activado.');
  EXECUTE n;

  d := pg_get_functiondef('public.avisar_baja_del_contratado()'::regprocedure);
  n := replace(d, $q$'tag', 'baja-' || OLD.id)$q$, $q$'tag', 'baja-' || OLD.id, 'de', OLD.professional_user_id)$q$);
  IF n = d THEN RAISE EXCEPTION 'avisar_baja_del_contratado ha cambiado'; END IF;
  EXECUTE n;
END $$;
