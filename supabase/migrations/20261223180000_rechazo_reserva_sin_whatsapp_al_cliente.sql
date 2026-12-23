-- 23 dic 2026: un aviso "X no está disponible" por cada profesional que rechaza llegaba también por
-- WhatsApp al cliente particular (3 mensajes con la solicitud de Miño). Con el tag "rem-…" send-push
-- no lo manda por WhatsApp (tipoDeAviso descarta los recordatorios) y el aviso en la app y el push siguen igual.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.avisar_organizador_estado_reserva'::regproc);
  IF position('rem-rechazo-' in d) = 0 THEN
    d := replace(d, '''url'', v_link));',
      '''url'', v_link) || CASE WHEN NEW.status = ''rejected'' THEN jsonb_build_object(''tag'', ''rem-rechazo-'' || NEW.id) ELSE ''{}''::jsonb END);');
    IF position('rem-rechazo-' in d) = 0 THEN RAISE EXCEPTION 'no se encontró el punto a cambiar'; END IF;
    EXECUTE d;
  END IF;
END $$;
