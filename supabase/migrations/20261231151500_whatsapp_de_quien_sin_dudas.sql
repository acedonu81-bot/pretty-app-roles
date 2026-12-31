-- El número lo escribe cada uno en su cuenta, sin comprobar. Si lo tienen dos cuentas, o la
-- cuenta nunca ha recibido un WhatsApp nuestro, no se adivina: la respuesta va solo al buzón
-- de XPEAK y no al chat, que lo leería el dueño de la otra cuenta (31 dic 2026).
CREATE OR REPLACE FUNCTION public.whatsapp_de_quien(p_tel text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'pg_catalog', 'public' AS $$
  WITH t AS (
    SELECT user_id, regexp_replace(regexp_replace(whatsapp_phone, '\D', '', 'g'), '^00', '') n
    FROM public.alert_preferences WHERE whatsapp_phone IS NOT NULL
    UNION
    SELECT user_id, regexp_replace(regexp_replace(phone, '\D', '', 'g'), '^00', '')
    FROM public.profile_private_data WHERE phone IS NOT NULL
  ), cuentas AS (
    SELECT DISTINCT t.user_id FROM t
    WHERE p_tel ~ '^\d{10,15}$' AND (t.n = p_tel OR (length(t.n) = 9 AND '34' || t.n = p_tel))
  )
  SELECT c.user_id FROM cuentas c
  WHERE (SELECT count(*) FROM cuentas) = 1
    AND EXISTS (SELECT 1 FROM public.whatsapp_envios w WHERE w.user_id = c.user_id AND w.estado = 'enviado')
$$;
