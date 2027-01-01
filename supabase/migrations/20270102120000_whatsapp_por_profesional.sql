-- WhatsApp al cliente: los 10 minutos se cuentan por profesional, y lo que no sale se aplaza (1 ene 2027).
-- Antes contaban por cliente y lo que llegaba en ese rato se perdía: del 13 al 30 de diciembre, 10 mensajes
-- escritos por profesionales no avisaron. Daniel: el cliente se tiene que enterar si le escriben o entra otro precio.

-- Quién escribe. NULL = aviso general (el resumen de la comparativa, «aún no ha confirmado»).
ALTER TABLE public.whatsapp_envios ADD COLUMN IF NOT EXISTS de uuid;
CREATE INDEX IF NOT EXISTS whatsapp_envios_turno_idx ON public.whatsapp_envios (user_id, tipo, created_at DESC);

-- Lo que llegó demasiado pronto. Uno por cliente y profesional: al salir vale por todo lo que escribió en ese rato.
CREATE TABLE IF NOT EXISTS public.whatsapp_aplazados (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  tipo text NOT NULL,
  de uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  aviso jsonb NOT NULL,
  -- El mensaje del chat, para no avisar de algo ya leído. NULL = precio u otro aviso: sale siempre.
  mensaje_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, tipo, de)
);
ALTER TABLE public.whatsapp_aplazados ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.whatsapp_aplazados FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.whatsapp_aplazados TO service_role;
COMMENT ON TABLE public.whatsapp_aplazados IS 'WhatsApp al cliente que esperan a que pasen 10 minutos del anterior del mismo profesional. Solo servidor.';

-- Se cambia, no se añade otra: con dos versiones la llamada de tres datos sería ambigua.
-- Sin p_de se comporta como hasta ahora (cualquier aviso reciente cuenta).
DROP FUNCTION IF EXISTS public.whatsapp_turno(uuid, text, timestamptz);
CREATE OR REPLACE FUNCTION public.whatsapp_turno(p_user uuid, p_tipo text, p_desde timestamptz, p_de uuid DEFAULT NULL)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v bigint;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('whatsapp:' || p_user || ':' || p_tipo, 0));
  IF EXISTS (SELECT 1 FROM public.whatsapp_envios WHERE user_id = p_user AND tipo = p_tipo AND created_at >= p_desde
             AND (p_de IS NULL OR de = p_de)) THEN
    RETURN NULL;
  END IF;
  -- Este aviso ya cubre lo que tuviera esperando el mismo profesional.
  DELETE FROM public.whatsapp_aplazados WHERE user_id = p_user AND tipo = p_tipo AND de = p_de;
  -- Nace como error y pasa a enviado cuando Meta contesta: si el envío se corta, queda bien apuntado.
  INSERT INTO public.whatsapp_envios (user_id, tipo, estado, detalle, de) VALUES (p_user, p_tipo, 'error', 'a medias', p_de) RETURNING id INTO v;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.whatsapp_turno(uuid, text, timestamptz, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_turno(uuid, text, timestamptz, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.whatsapp_aplazar(p_user uuid, p_tipo text, p_de uuid, p_aviso jsonb, p_mensaje uuid DEFAULT NULL)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO public.whatsapp_aplazados AS a (user_id, tipo, de, aviso, mensaje_id)
  VALUES (p_user, p_tipo, p_de, p_aviso, p_mensaje)
  ON CONFLICT (user_id, tipo, de) DO UPDATE SET aviso = excluded.aviso, created_at = now(),
    -- Si uno de los dos era un precio, sale aunque haya leído el chat.
    mensaje_id = CASE WHEN a.mensaje_id IS NULL THEN NULL ELSE excluded.mensaje_id END;
$$;
REVOKE ALL ON FUNCTION public.whatsapp_aplazar(uuid, text, uuid, jsonb, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_aplazar(uuid, text, uuid, jsonb, uuid) TO service_role;

-- Coge (y borra) los que ya tocan. Lo que el cliente ya ha visto se borra sin avisar, y lo de hace más de un día también.
CREATE OR REPLACE FUNCTION public.whatsapp_aplazados_listos(p_desde timestamptz)
RETURNS TABLE (user_id uuid, tipo text, de uuid, aviso jsonb, mensaje_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
#variable_conflict use_column
BEGIN
  DELETE FROM public.whatsapp_aplazados a
   WHERE a.created_at < now() - interval '1 day'
      OR (a.mensaje_id IS NOT NULL AND (
            NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = a.mensaje_id AND m.deleted_at IS NULL AND NOT coalesce(m.read, false))
            -- «Tu fiesta» enseña la conversación pero no marca los mensajes como leídos.
            OR EXISTS (SELECT 1 FROM public.analytics_events e WHERE e.user_id = a.user_id AND e.event_name = 'tu_fiesta' AND e.created_at > a.created_at)));
  RETURN QUERY
  DELETE FROM public.whatsapp_aplazados a
   WHERE NOT EXISTS (SELECT 1 FROM public.whatsapp_envios w
                      WHERE w.user_id = a.user_id AND w.tipo = a.tipo AND w.de = a.de AND w.created_at >= p_desde)
  RETURNING a.user_id, a.tipo, a.de, a.aviso, a.mensaje_id;
END $$;
REVOKE ALL ON FUNCTION public.whatsapp_aplazados_listos(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_aplazados_listos(timestamptz) TO service_role;

-- El aviso de «te ha escrito» dice quién y qué mensaje es. Se cambia solo esa línea sobre la función viva;
-- si no está tal cual, la migración para en vez de pisar algo más nuevo.
DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.notify_new_message()'::regprocedure);
  n := replace(d, $q$'url', '/dashboard?view=messages')$q$, $q$'url', '/dashboard?view=messages', 'de', NEW.sender_id, 'mensaje_id', NEW.id)$q$);
  IF n = d THEN RAISE EXCEPTION 'notify_new_message ha cambiado'; END IF;
  EXECUTE n;
END $$;
