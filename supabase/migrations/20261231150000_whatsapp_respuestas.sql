-- Lo que la gente contesta al WhatsApp de XPEAK (31 dic 2026). Hasta hoy el webhook solo
-- miraba los estados de entrega y las respuestas se perdían sin que nadie las viera.
CREATE TABLE IF NOT EXISTS public.whatsapp_respuestas (
  id bigserial PRIMARY KEY,
  wa_message_id text NOT NULL UNIQUE,
  telefono text NOT NULL,
  nombre text,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  texto text NOT NULL,
  recibido_at timestamptz NOT NULL,
  chat_message_id uuid,
  avisado_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS whatsapp_respuestas_user_idx ON public.whatsapp_respuestas (user_id);

-- Lleva teléfonos y texto privado: solo la función de servidor.
ALTER TABLE public.whatsapp_respuestas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.whatsapp_respuestas FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.whatsapp_respuestas TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.whatsapp_respuestas_id_seq TO service_role;

-- De quién es un número (Meta lo manda en internacional y sin «+»). Si lo comparten dos
-- cuentas, la última a la que se escribió. El de WhatsApp manda sobre el teléfono privado.
CREATE OR REPLACE FUNCTION public.whatsapp_de_quien(p_tel text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'pg_catalog', 'public' AS $$
  WITH t AS (
    SELECT user_id, regexp_replace(regexp_replace(whatsapp_phone, '\D', '', 'g'), '^00', '') n, 0 orden
    FROM public.alert_preferences WHERE whatsapp_phone IS NOT NULL
    UNION ALL
    SELECT user_id, regexp_replace(regexp_replace(phone, '\D', '', 'g'), '^00', ''), 1
    FROM public.profile_private_data WHERE phone IS NOT NULL
  )
  SELECT t.user_id FROM t
  WHERE p_tel ~ '^\d{10,15}$' AND (t.n = p_tel OR (length(t.n) = 9 AND '34' || t.n = p_tel))
  ORDER BY (SELECT max(w.created_at) FROM public.whatsapp_envios w WHERE w.user_id = t.user_id) DESC NULLS LAST, t.orden
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.whatsapp_de_quien(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_de_quien(text) TO service_role;
