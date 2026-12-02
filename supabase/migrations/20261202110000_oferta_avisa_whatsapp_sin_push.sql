-- Un DJ Premium con WhatsApp activado pero sin push también debe recibir el
-- aviso de oferta nueva (2 dic 2026). avisar_oferta_a solo llamaba a send-push
-- si había push_subscriptions; send-push es quien decide si va por WhatsApp.
-- Se parchea la definición viva para no pisar cambios posteriores del cuerpo.
DO $$
DECLARE
  d text := pg_get_functiondef('public.avisar_oferta_a(public.event_requests, uuid, boolean)'::regprocedure);
  antes text := 'IF EXISTS (SELECT 1 FROM public.push_subscriptions s WHERE s.user_id = p_dest) THEN';
BEGIN
  IF position('whatsapp_activo' in d) > 0 THEN RETURN; END IF;
  IF position(antes in d) = 0 THEN
    RAISE EXCEPTION 'avisar_oferta_a ha cambiado: revisar a mano la condición de push';
  END IF;
  EXECUTE replace(d, antes,
    'IF EXISTS (SELECT 1 FROM public.push_subscriptions s WHERE s.user_id = p_dest)
       OR EXISTS (SELECT 1 FROM public.alert_preferences ap WHERE ap.user_id = p_dest AND ap.whatsapp_activo) THEN');
END $$;
