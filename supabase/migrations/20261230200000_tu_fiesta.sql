-- «Tu fiesta» (30 dic 2026): el cliente ve las propuestas, escucha y elige desde el enlace del
-- WhatsApp o del correo, sin contraseña. De 13 solicitudes, 11 tuvieron algún «sí» y 7 clientes
-- no contestaron. Elegir usa el mismo acuerdo del chat: aquí solo se escribe por el cliente.
-- Aplicar suelta (nunca db push): supabase db query --linked -f <este archivo>

ALTER TABLE public.flash_bookings
  ADD COLUMN IF NOT EXISTS precio_total boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS precio_horas numeric,
  ADD COLUMN IF NOT EXISTS incluye text[],
  ADD COLUMN IF NOT EXISTS quiero_at timestamptz,
  ADD COLUMN IF NOT EXISTS quiero_aviso_at timestamptz,
  ADD COLUMN IF NOT EXISTS descartada_at timestamptz,
  ADD COLUMN IF NOT EXISTS fecha_pedida text,
  ADD COLUMN IF NOT EXISTS oferta_n integer NOT NULL DEFAULT 0;
ALTER TABLE public.flash_bookings DROP CONSTRAINT IF EXISTS flash_bookings_precio_horas_chk;
ALTER TABLE public.flash_bookings ADD CONSTRAINT flash_bookings_precio_horas_chk
  CHECK (precio_horas IS NULL OR (precio_horas >= 0.5 AND precio_horas <= 24));
ALTER TABLE public.flash_bookings DROP CONSTRAINT IF EXISTS flash_bookings_incluye_chk;
ALTER TABLE public.flash_bookings ADD CONSTRAINT flash_bookings_incluye_chk
  CHECK (incluye IS NULL OR incluye <@ ARRAY['sonido', 'luces']::text[]);
COMMENT ON COLUMN public.flash_bookings.precio_total IS 'true: precio_orientativo es el total; false: es un «desde»';

-- Si acuerdan otro día, la reserva cambia de fecha: sin esto se salía de la página de su fiesta.
CREATE OR REPLACE FUNCTION public.flash_bookings_fecha_pedida()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
  NEW.fecha_pedida := COALESCE(OLD.fecha_pedida, OLD.event_date);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_flash_bookings_fecha_pedida ON public.flash_bookings;
CREATE TRIGGER trg_flash_bookings_fecha_pedida BEFORE UPDATE OF event_date ON public.flash_bookings
  FOR EACH ROW WHEN (NEW.source = 'particular' AND NEW.event_date IS DISTINCT FROM OLD.event_date)
  EXECUTE FUNCTION public.flash_bookings_fecha_pedida();

-- Si el cliente ya le ha dicho que sí, el profesional no cambia por debajo lo que el cliente vio.
-- Para otro precio está «Proponer» en el chat, que el cliente tiene que aceptar. Vale igual si el
-- cliente aceptó desde el chat y no desde su página. oferta_n cuenta los cambios: quien acepta
-- dice cuál estaba viendo.
CREATE OR REPLACE FUNCTION public.flash_bookings_oferta_fija()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE a record;
BEGIN
  IF auth.uid() = OLD.professional_user_id AND OLD.created_by IS NOT NULL THEN
    IF OLD.quiero_at IS NOT NULL OR OLD.status IN ('confirmed', 'accepted', 'completed', 'closed') THEN
      RAISE EXCEPTION 'oferta_ya_elegida';
    END IF;
    SELECT * INTO a FROM acuerdo_abierto(tu_fiesta_conversacion(OLD.created_by, OLD.professional_user_id, false), OLD.created_at);
    IF a.cierre IS NOT NULL OR OLD.created_by = ANY (a.quienes) THEN RAISE EXCEPTION 'oferta_ya_elegida'; END IF;
  END IF;
  NEW.oferta_n := OLD.oferta_n + 1;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_flash_bookings_oferta_fija ON public.flash_bookings;
CREATE TRIGGER trg_flash_bookings_oferta_fija BEFORE UPDATE OF precio_orientativo, precio_total, precio_horas, incluye, professional_note ON public.flash_bookings
  FOR EACH ROW WHEN (OLD.source = 'particular' AND (OLD.precio_orientativo, OLD.precio_total, OLD.precio_horas, OLD.incluye, OLD.professional_note)
    IS DISTINCT FROM (NEW.precio_orientativo, NEW.precio_total, NEW.precio_horas, NEW.incluye, NEW.professional_note))
  EXECUTE FUNCTION public.flash_bookings_oferta_fija();
REVOKE ALL ON FUNCTION public.flash_bookings_oferta_fija() FROM PUBLIC, anon, authenticated;

GRANT SELECT (precio_total, precio_horas, incluye, quiero_at) ON public.flash_bookings TO authenticated;
GRANT UPDATE (precio_total, precio_horas, incluye) ON public.flash_bookings TO authenticated;

-- Nace apagado: hasta encenderlo, todo sigue como antes.
INSERT INTO public.interruptores (clave, activo, nota)
VALUES ('tu_fiesta', false, 'Página «Tu fiesta»: enlaces del WhatsApp y del correo al cliente')
ON CONFLICT (clave) DO NOTHING;

-- Qué pidió: «dj», «camareros»… Vacío si no se sabe.
CREATE OR REPLACE FUNCTION public.servicio_solicitud(p_desc text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT lower(trim(COALESCE(
    substring(COALESCE(p_desc, '') FROM 'que busca ([^.\]]+?) para un '),
    (SELECT e[1] FROM regexp_matches(COALESCE(p_desc, ''), '\[([^\]]+)\]', 'g') WITH ORDINALITY AS r(e, n)
      WHERE e[1] !~* '^(personas|horario|música)\s*:' AND e[1] !~* '^(particular|directa)$'
      ORDER BY n OFFSET 1 LIMIT 1),
    '')))
$$;

-- Para la misma fiesta se puede pedir un DJ y un fotógrafo: elegir uno no descarta al otro.
CREATE OR REPLACE FUNCTION public.mismo_servicio(p_desc1 text, p_rol1 text, p_desc2 text, p_rol2 text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN servicio_solicitud(p_desc1) = '' OR servicio_solicitud(p_desc2) = ''
    THEN COALESCE(p_rol1, '') = COALESCE(p_rol2, '')
    ELSE servicio_solicitud(p_desc1) = servicio_solicitud(p_desc2) END
$$;

-- Acuerdo abierto de una conversación, con la misma cuenta que cerrar_acuerdo_chat.
-- cierre: último mensaje que cerró un acuerdo que no ha quedado registrado como reserva.
-- p_desde: uno anterior a la solicitud era de otra fiesta y no cuenta.
CREATE OR REPLACE FUNCTION public.acuerdo_abierto(p_conv uuid, p_desde timestamptz)
RETURNS TABLE (quienes uuid[], cond text, mensajes uuid[], cierre uuid)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE x record; v_r text;
BEGIN
  quienes := '{}'; cond := ''; mensajes := '{}'; cierre := NULL;
  FOR x IN SELECT id, sender_id, content, created_at FROM messages
    WHERE conversation_id = p_conv AND deleted_at IS NULL AND content LIKE '[[acuerdo:aceptado|ACUERDO|%'
    ORDER BY created_at, id
  LOOP
    v_r := COALESCE(substring(x.content FROM '^\[\[acuerdo:aceptado\|ACUERDO\|(.*)\]\]$'), '');
    IF cardinality(quienes) > 0 AND v_r IS DISTINCT FROM cond THEN quienes := '{}'; mensajes := '{}'; END IF;
    IF cardinality(quienes) = 0 THEN cond := v_r; END IF;
    IF NOT (x.sender_id = ANY (quienes)) THEN quienes := quienes || x.sender_id; END IF;
    mensajes := mensajes || x.id;
    cierre := NULL;
    IF cardinality(quienes) >= 2 THEN
      IF x.created_at >= p_desde AND NOT EXISTS (SELECT 1 FROM flash_bookings b WHERE b.chat_message_id = x.id) THEN cierre := x.id; END IF;
      quienes := '{}'; mensajes := '{}'; cond := '';
    END IF;
  END LOOP;
  RETURN NEXT;
END $$;

CREATE OR REPLACE FUNCTION public.tu_fiesta_conversacion(p_cliente uuid, p_pro uuid, p_crear boolean)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v uuid;
BEGIN
  SELECT id INTO v FROM conversations
   WHERE (participant_a = p_cliente AND participant_b = p_pro) OR (participant_a = p_pro AND participant_b = p_cliente)
   ORDER BY last_message_at DESC NULLS LAST LIMIT 1;
  IF v IS NULL AND p_crear THEN
    INSERT INTO conversations (participant_a, participant_b) VALUES (LEAST(p_cliente, p_pro), GREATEST(p_cliente, p_pro))
    ON CONFLICT (participant_a, participant_b) DO UPDATE SET last_message_at = now() RETURNING id INTO v;
  END IF;
  RETURN v;
END $$;

-- Actúa como el cliente: los disparadores de messages y cerrar_acuerdo_chat miran auth.uid().
CREATE OR REPLACE FUNCTION public.tu_fiesta_como(p_cliente uuid)
RETURNS void LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', p_cliente, 'role', 'service_role')::text, true);
  PERFORM set_config('request.jwt.claim.sub', p_cliente::text, true);
  -- Un solo cambio a la vez por cliente: dos toques, o dos móviles, van en fila.
  PERFORM pg_advisory_xact_lock(hashtextextended('tu_fiesta:' || p_cliente, 0));
END $$;

-- Retira lo que el cliente tenía propuesto a otros del mismo servicio. Devuelve la reserva que ya
-- se hubiera cerrado mientras tanto (el profesional aceptó a la vez), para no elegir a dos.
CREATE OR REPLACE FUNCTION public.tu_fiesta_retirar_otros(p_cliente uuid, p_fecha text, p_desc text, p_rol text, p_menos uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b record; a record; v_conv uuid;
BEGIN
  FOR b IN SELECT * FROM flash_bookings
    WHERE created_by = p_cliente AND source = 'particular' AND event_date = p_fecha AND status = 'disponible'
      AND professional_user_id IS NOT NULL AND professional_user_id IS DISTINCT FROM p_menos
      AND mismo_servicio(event_description, professional_role, p_desc, p_rol)
  LOOP
    v_conv := tu_fiesta_conversacion(p_cliente, b.professional_user_id, false);
    CONTINUE WHEN v_conv IS NULL;
    SELECT * INTO a FROM acuerdo_abierto(v_conv, b.created_at);
    IF a.cierre IS NOT NULL THEN RETURN cerrar_acuerdo_chat(a.cierre); END IF;
    IF p_cliente = ANY (a.quienes) THEN
      UPDATE messages SET deleted_at = now() WHERE id = ANY (a.mensajes) AND sender_id = p_cliente;
      UPDATE flash_bookings SET quiero_at = NULL, quiero_aviso_at = NULL WHERE id = b.id;
      INSERT INTO notifications (user_id, type, title, body, link)
      VALUES (b.professional_user_id, 'acuerdo_retirado',
        COALESCE(NULLIF(trim(b.requester_name), ''), 'El cliente') || ' ha retirado su propuesta',
        'No guardes la fecha' || COALESCE(' del ' || fecha_legible(b.event_date), '') || '. Si vuelve a elegirte, te avisamos.',
        '/dashboard?view=messages');
    END IF;
  END LOOP;
  RETURN NULL;
END $$;

-- «Lo quiero». p_cond: las condiciones del acuerdo (f=16/01/2027;c=Madrid;p=300;e=Cumpleaños).
CREATE OR REPLACE FUNCTION public.tu_fiesta_quiero(p_cliente uuid, p_booking uuid, p_cond text, p_oferta integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b flash_bookings%ROWTYPE; a record; v_conv uuid; v_msg uuid; v_otra uuid;
BEGIN
  PERFORM tu_fiesta_como(p_cliente);
  SELECT * INTO b FROM flash_bookings
   WHERE id = p_booking AND created_by = p_cliente AND source = 'particular' AND professional_user_id IS NOT NULL FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('estado', 'no_disponible'); END IF;
  IF b.status IN ('confirmed', 'accepted', 'completed', 'closed') THEN RETURN jsonb_build_object('estado', 'confirmado'); END IF;
  IF b.status <> 'disponible' OR EXISTS (SELECT 1 FROM blocked_users k
       WHERE (k.blocker_id = p_cliente AND k.blocked_id = b.professional_user_id)
          OR (k.blocker_id = b.professional_user_id AND k.blocked_id = p_cliente)) THEN
    RETURN jsonb_build_object('estado', 'no_disponible');
  END IF;
  -- Con la fila ya bloqueada: lo que acepta es lo que estaba viendo.
  IF b.oferta_n IS DISTINCT FROM p_oferta THEN RETURN jsonb_build_object('estado', 'cambio_precio'); END IF;
  IF p_cond !~ '^f=[0-9]{1,2}/[0-9]{1,2}/[0-9]{4};c=[^][;=|]{2,60};p=[0-9]{1,7}([.,][0-9]{1,2})?(;e=[^][;=|]{1,60})?$' THEN
    RAISE EXCEPTION 'condiciones no válidas';
  END IF;
  IF EXISTS (SELECT 1 FROM flash_bookings o WHERE o.created_by = p_cliente AND o.source = 'particular' AND o.id <> b.id
       AND COALESCE(o.fecha_pedida, o.event_date) = COALESCE(b.fecha_pedida, b.event_date) AND o.status IN ('confirmed', 'accepted', 'completed', 'closed')
       AND mismo_servicio(o.event_description, o.professional_role, b.event_description, b.professional_role)) THEN
    RETURN jsonb_build_object('estado', 'cubierta');
  END IF;

  -- Cada elección avisa por correo y móvil: cambiar de uno a otro sin parar los llenaría de avisos.
  IF (SELECT count(*) FROM messages WHERE sender_id = p_cliente AND content LIKE '[[acuerdo:aceptado|%'
       AND created_at > now() - interval '1 hour') >= 8 THEN
    RETURN jsonb_build_object('estado', 'limite');
  END IF;

  v_otra := tu_fiesta_retirar_otros(p_cliente, b.event_date, b.event_description, b.professional_role, b.professional_user_id);
  IF v_otra IS NOT NULL THEN RETURN jsonb_build_object('estado', 'cubierta'); END IF;

  v_conv := tu_fiesta_conversacion(p_cliente, b.professional_user_id, true);
  SELECT * INTO a FROM acuerdo_abierto(v_conv, b.created_at);
  IF a.cierre IS NOT NULL THEN
    PERFORM cerrar_acuerdo_chat(a.cierre);
    RETURN jsonb_build_object('estado', 'confirmado');
  END IF;
  -- Ya se lo había dicho con lo mismo: no se repite.
  IF p_cliente = ANY (a.quienes) AND a.cond = p_cond THEN
    UPDATE flash_bookings SET quiero_at = COALESCE(quiero_at, now()) WHERE id = b.id;
    RETURN jsonb_build_object('estado', 'ya');
  END IF;

  INSERT INTO messages (conversation_id, sender_id, content, created_at)
  VALUES (v_conv, p_cliente, '[[acuerdo:aceptado|ACUERDO|' || p_cond || ']]', clock_timestamp()) RETURNING id INTO v_msg;
  UPDATE conversations SET last_message_at = now(), deleted_by_a = false, deleted_by_b = false WHERE id = v_conv;
  UPDATE messages SET read = true WHERE conversation_id = v_conv AND sender_id = b.professional_user_id AND read = false;
  UPDATE flash_bookings SET quiero_at = now(), quiero_aviso_at = NULL, descartada_at = NULL WHERE id = b.id;

  -- El profesional ya había propuesto justo eso: con este mensaje queda cerrado.
  IF b.professional_user_id = ANY (a.quienes) AND a.cond = p_cond THEN
    PERFORM cerrar_acuerdo_chat(v_msg);
    RETURN jsonb_build_object('estado', 'confirmado', 'mensaje', v_msg);
  END IF;
  RETURN jsonb_build_object('estado', 'propuesto', 'mensaje', v_msg);
END $$;

-- Duda o ajuste: un mensaje normal del cliente. El mismo texto en 10 minutos no se repite.
CREATE OR REPLACE FUNCTION public.tu_fiesta_escribir(p_cliente uuid, p_booking uuid, p_texto text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b flash_bookings%ROWTYPE; v_conv uuid; v_texto text := trim(p_texto); v_msg uuid;
BEGIN
  PERFORM tu_fiesta_como(p_cliente);
  IF length(v_texto) NOT BETWEEN 1 AND 900 OR v_texto LIKE '[[%' THEN RAISE EXCEPTION 'texto no válido'; END IF;
  SELECT * INTO b FROM flash_bookings WHERE id = p_booking AND created_by = p_cliente AND source = 'particular'
    AND professional_user_id IS NOT NULL AND status IN ('disponible', 'confirmed', 'accepted', 'completed', 'closed');
  IF NOT FOUND OR EXISTS (SELECT 1 FROM blocked_users k
       WHERE (k.blocker_id = p_cliente AND k.blocked_id = b.professional_user_id)
          OR (k.blocker_id = b.professional_user_id AND k.blocked_id = p_cliente)) THEN
    RETURN jsonb_build_object('estado', 'no_disponible');
  END IF;
  v_conv := tu_fiesta_conversacion(p_cliente, b.professional_user_id, true);
  IF EXISTS (SELECT 1 FROM messages WHERE conversation_id = v_conv AND sender_id = p_cliente AND content = v_texto
       AND deleted_at IS NULL AND created_at > now() - interval '10 minutes') THEN
    RETURN jsonb_build_object('estado', 'ya');
  END IF;
  IF (SELECT count(*) FROM messages WHERE sender_id = p_cliente AND created_at > now() - interval '1 hour') >= 20 THEN
    RETURN jsonb_build_object('estado', 'limite');
  END IF;
  INSERT INTO messages (conversation_id, sender_id, content, created_at)
  VALUES (v_conv, p_cliente, v_texto, clock_timestamp()) RETURNING id INTO v_msg;
  UPDATE conversations SET last_message_at = now(), deleted_by_a = false, deleted_by_b = false WHERE id = v_conv;
  UPDATE messages SET read = true WHERE conversation_id = v_conv AND sender_id = b.professional_user_id AND read = false;
  RETURN jsonb_build_object('estado', 'enviado', 'mensaje', v_msg);
END $$;

-- «No me convence ninguno»: retira lo propuesto y aparta a los que ya ha visto.
CREATE OR REPLACE FUNCTION public.tu_fiesta_ninguno(p_cliente uuid, p_fecha text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b record; v_n int := 0; v_otra uuid;
BEGIN
  PERFORM tu_fiesta_como(p_cliente);
  FOR b IN SELECT DISTINCT ON (servicio_solicitud(event_description), professional_role) event_description, professional_role
    FROM flash_bookings WHERE created_by = p_cliente AND source = 'particular' AND event_date = p_fecha AND status = 'disponible'
  LOOP
    IF EXISTS (SELECT 1 FROM flash_bookings o WHERE o.created_by = p_cliente AND o.source = 'particular' AND o.fecha_pedida = p_fecha
         AND o.status IN ('confirmed', 'accepted', 'completed', 'closed')
         AND mismo_servicio(o.event_description, o.professional_role, b.event_description, b.professional_role)) THEN
      RETURN jsonb_build_object('estado', 'cubierta');
    END IF;
    v_otra := tu_fiesta_retirar_otros(p_cliente, p_fecha, b.event_description, b.professional_role, NULL);
    IF v_otra IS NOT NULL THEN RETURN jsonb_build_object('estado', 'cubierta'); END IF;
  END LOOP;
  UPDATE flash_bookings SET descartada_at = now() WHERE created_by = p_cliente AND source = 'particular'
    AND event_date = p_fecha AND status = 'disponible' AND descartada_at IS NULL;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN jsonb_build_object('estado', CASE WHEN v_n > 0 THEN 'apartados' ELSE 'ya' END, 'cuantos', v_n);
END $$;

-- Registra un acuerdo que los dos aceptaron y cuyo navegador se cerró antes de guardarlo.
CREATE OR REPLACE FUNCTION public.tu_fiesta_cerrar(p_cliente uuid, p_booking uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b flash_bookings%ROWTYPE; a record; v_conv uuid;
BEGIN
  PERFORM tu_fiesta_como(p_cliente);
  SELECT * INTO b FROM flash_bookings WHERE id = p_booking AND created_by = p_cliente AND source = 'particular' AND status = 'disponible';
  IF NOT FOUND THEN RETURN false; END IF;
  v_conv := tu_fiesta_conversacion(p_cliente, b.professional_user_id, false);
  IF v_conv IS NULL THEN RETURN false; END IF;
  SELECT * INTO a FROM acuerdo_abierto(v_conv, b.created_at);
  IF a.cierre IS NULL THEN RETURN false; END IF;
  PERFORM cerrar_acuerdo_chat(a.cierre);
  RETURN true;
END $$;

DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['acuerdo_abierto(uuid,timestamptz)', 'tu_fiesta_conversacion(uuid,uuid,boolean)', 'tu_fiesta_como(uuid)',
    'tu_fiesta_retirar_otros(uuid,text,text,text,uuid)', 'tu_fiesta_quiero(uuid,uuid,text,integer)', 'tu_fiesta_escribir(uuid,uuid,text)',
    'tu_fiesta_ninguno(uuid,text)', 'tu_fiesta_cerrar(uuid,uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP;
END $$;

-- Al confirmarse uno, los demás del mismo servicio dejan de esperar. Los que dijeron que sí siguen
-- disponibles: si el acuerdo se cae, el cliente aún puede elegirlos.
CREATE OR REPLACE FUNCTION public.flash_bookings_cubierta()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record; v_quien text;
BEGIN
  IF NOT COALESCE((SELECT activo FROM interruptores WHERE clave = 'tu_fiesta'), false) THEN RETURN NEW; END IF;
  BEGIN
    v_quien := COALESCE(NULLIF(trim(NEW.requester_name), ''), 'El cliente');
    FOR o IN SELECT id, professional_user_id, status FROM flash_bookings
      WHERE created_by = NEW.created_by AND source = 'particular' AND event_date = OLD.event_date AND id <> NEW.id
        AND professional_user_id IS NOT NULL AND professional_user_id IS DISTINCT FROM NEW.professional_user_id
        AND status IN ('pending', 'disponible')
        AND mismo_servicio(event_description, professional_role, OLD.event_description, OLD.professional_role)
    LOOP
      IF o.status = 'pending' THEN UPDATE flash_bookings SET status = 'cancelled' WHERE id = o.id; END IF;
      INSERT INTO notifications (user_id, type, title, body, link)
      SELECT o.professional_user_id, 'solicitud_resuelta', v_quien || ' ya ha elegido profesional',
             'Su solicitud' || COALESCE(' del ' || fecha_legible(OLD.event_date), '') || ' está cubierta. Gracias por tu tiempo.',
             '/dashboard?view=flashbooking'
       WHERE NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id = o.professional_user_id AND n.type = 'solicitud_resuelta'
         AND n.title = v_quien || ' ya ha elegido profesional' AND n.created_at > now() - interval '7 days');
    END LOOP;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'flash_bookings_cubierta: %', SQLERRM; -- nunca impide cerrar el acuerdo
  END;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.flash_bookings_cubierta() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_flash_bookings_cubierta ON public.flash_bookings;
CREATE TRIGGER trg_flash_bookings_cubierta AFTER UPDATE OF status ON public.flash_bookings
  FOR EACH ROW WHEN (NEW.status = 'confirmed' AND OLD.status IS DISTINCT FROM 'confirmed'
    AND NEW.source = 'particular' AND NEW.created_by IS NOT NULL)
  EXECUTE FUNCTION public.flash_bookings_cubierta();

-- Fallos que ya estaban y el candado de abajo. Se cambia solo la línea que falla sobre la función viva; si no está
-- tal cual, la migración para en vez de pisar algo más nuevo.
-- Un WhatsApp al cliente cada vez: varios avisos a la vez miraban «¿le he escrito hace poco?» antes
-- de que ninguno se hubiera apuntado, y salían dos. Aquí se mira y se apunta en el mismo paso.
CREATE OR REPLACE FUNCTION public.whatsapp_turno(p_user uuid, p_tipo text, p_desde timestamptz)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v bigint;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('whatsapp:' || p_user || ':' || p_tipo, 0));
  IF EXISTS (SELECT 1 FROM public.whatsapp_envios WHERE user_id = p_user AND tipo = p_tipo AND created_at >= p_desde) THEN
    RETURN NULL;
  END IF;
  -- Nace como error y pasa a enviado cuando Meta contesta: si el envío se corta, queda bien apuntado.
  INSERT INTO public.whatsapp_envios (user_id, tipo, estado, detalle) VALUES (p_user, p_tipo, 'error', 'a medias') RETURNING id INTO v;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.whatsapp_turno(uuid, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_turno(uuid, text, timestamptz) TO service_role;

DO $$
DECLARE d text; n text;
BEGIN
  d := pg_get_functiondef('public.cerrar_acuerdo_chat(uuid)'::regprocedure);
  -- Con dos fechas abiertas con el mismo profesional confirmaba la más nueva, fuera o no la suya.
  n := replace(d, 'AND status IN (''disponible'', ''pending'') AND chat_message_id IS NULL
                ORDER BY created_at DESC LIMIT 1)',
    'AND status IN (''disponible'', ''pending'') AND chat_message_id IS NULL
                ORDER BY (event_date IS NOT DISTINCT FROM to_char(v_fecha, ''YYYY-MM-DD'')) DESC, created_at DESC LIMIT 1)');
  IF n = d THEN RAISE EXCEPTION 'cerrar_acuerdo_chat ha cambiado: revisar la fecha'; END IF;
  d := n;
  -- La descripción (horario, personas, qué pidió) se perdía al cerrar.
  n := replace(d, 'event_description = COALESCE(v_evento, event_description), agreed_price',
    'event_description = CASE WHEN source = ''particular'' THEN COALESCE(NULLIF(event_description, ''''), v_evento) ELSE COALESCE(v_evento, event_description) END, agreed_price');
  IF n = d THEN RAISE EXCEPTION 'cerrar_acuerdo_chat ha cambiado: revisar la descripción'; END IF;
  d := n;
  -- Si el profesional acepta justo cuando el cliente elige a otro, van en fila: nunca quedan dos.
  n := replace(d, 'SELECT id INTO v_id FROM public.flash_bookings WHERE chat_message_id = m.id;
  IF FOUND THEN RETURN v_id; END IF;', 'PERFORM pg_advisory_xact_lock(hashtextextended(''tu_fiesta:'' || p.user_id, 0)) FROM public.profiles p
    WHERE p.user_id IN (c.participant_a, c.participant_b) AND p.is_primary AND p.role IN (''empresario'', ''pending'');
  SELECT id INTO v_id FROM public.flash_bookings WHERE chat_message_id = m.id;
  IF FOUND THEN RETURN v_id; END IF;');
  IF n = d THEN RAISE EXCEPTION 'cerrar_acuerdo_chat ha cambiado: revisar el candado'; END IF;
  EXECUTE n;

  d := pg_get_functiondef('public.cancelar_acuerdo_chat(uuid)'::regprocedure);
  -- Un acuerdo que venía de una solicitud no se podía cancelar: «acuerdo no encontrado».
  n := replace(d, 'WHERE id = p_booking_id AND source = ''chat'' AND chat_message_id IS NOT NULL', 'WHERE id = p_booking_id AND chat_message_id IS NOT NULL');
  IF n = d THEN RAISE EXCEPTION 'cancelar_acuerdo_chat ha cambiado'; END IF;
  EXECUTE n;
END $$;
