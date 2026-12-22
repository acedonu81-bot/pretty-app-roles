SET LOCAL lock_timeout = '3s';

-- 1. Cierre de cuenta de un profesional con reservas.
-- La app anonimiza su nombre y pone professional_user_id a NULL, pero al quedarse sin
-- dueño la fila dejaba de ser visible para él y RLS rechazaba el cambio: no podía cerrar
-- la cuenta. Se conserva el vínculo hasta que delete-account borra auth.users, y entonces
-- la FK (ON DELETE SET NULL) lo quita.
CREATE OR REPLACE FUNCTION public.flash_bookings_cierre_cuenta() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF current_user = 'authenticated'
     AND OLD.professional_user_id = (SELECT auth.uid())
     AND NEW.professional_user_id IS NULL THEN
    NEW.professional_user_id := OLD.professional_user_id;
    NEW.professional_name := 'Profesional eliminado';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.flash_bookings_cierre_cuenta() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_flash_bookings_cierre_cuenta BEFORE UPDATE OF professional_user_id ON public.flash_bookings
  FOR EACH ROW EXECUTE FUNCTION public.flash_bookings_cierre_cuenta();

-- 2. Aviso de datos que faltan: "text[] || 'literal'" se interpretaba como array y daba
-- "malformed array literal" en vez de SOLICITUD_INCOMPLETA. Solo cambia el ::text.
CREATE OR REPLACE FUNCTION public.event_requests_exige_datos()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE falta text[] := ARRAY[]::text[];
BEGIN
  IF auth.uid() IS NULL OR public.es_admin() THEN RETURN NEW; END IF;
  IF NOT public.es_organizador(auth.uid()) THEN
    RAISE EXCEPTION 'NECESITAS_PERFIL_ORGANIZADOR'
      USING HINT = 'Para publicar una oferta crea antes un perfil de organizador (Empresa / Sala)';
  END IF;
  IF public.solicitud_texto_basura(NEW.client_name) THEN falta := falta || 'nombre'::text; END IF;
  IF COALESCE(btrim(NEW.event_type), '') = '' THEN falta := falta || 'tipo de evento'::text; END IF;
  IF length(regexp_replace(COALESCE(NEW.city, ''), '[^[:alpha:]]', '', 'g')) < 3
     OR public.solicitud_texto_basura(NEW.city) THEN falta := falta || 'ciudad'::text; END IF;
  IF NOT (
       (NEW.event_dates IS NOT NULL AND array_length(NEW.event_dates, 1) > 0
          AND NOT EXISTS (SELECT 1 FROM unnest(NEW.event_dates) d WHERE d < (now() AT TIME ZONE 'Europe/Madrid')::date))
    OR public.solicitud_fecha_valida(NEW.event_date)
  ) THEN falta := falta || 'fecha'::text; END IF;
  IF NEW.budget_min IS NULL OR NEW.budget_max IS NULL OR NEW.budget_max < NEW.budget_min THEN falta := falta || 'presupuesto'::text; END IF;
  IF NEW.roles_needed IS NULL OR array_length(NEW.roles_needed, 1) IS NULL THEN falta := falta || 'profesionales'::text; END IF;
  IF COALESCE(btrim(NEW.description), '') = '' THEN falta := falta || 'descripcion'::text; END IF;
  IF array_length(falta, 1) > 0 THEN
    RAISE EXCEPTION 'SOLICITUD_INCOMPLETA:%', array_to_string(falta, ',')
      USING HINT = 'Sin todos los datos no se publica nada';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.flash_bookings_exige_datos()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  falta text[] := ARRAY[]::text[];
  quien uuid := auth.uid();
  desc_ text := COALESCE(NEW.event_description, '');
  autorregistro boolean := quien IS NOT NULL AND NEW.created_by = quien AND NEW.professional_user_id = quien;
BEGIN
  IF COALESCE(auth.role(), 'service_role') NOT IN ('anon', 'authenticated') OR public.es_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.source = 'chat' AND NEW.chat_message_id IS NOT NULL AND quien IS NOT NULL
     AND NEW.created_by IS NOT NULL AND NEW.professional_user_id IS NOT NULL
     AND NEW.created_by <> NEW.professional_user_id
     AND quien IN (NEW.created_by, NEW.professional_user_id)
     AND NOT EXISTS (SELECT 1 FROM public.flash_bookings b WHERE b.chat_message_id = NEW.chat_message_id)
     AND EXISTS (
       SELECT 1 FROM public.messages m
       JOIN public.conversations c ON c.id = m.conversation_id
       WHERE m.id = NEW.chat_message_id AND m.deleted_at IS NULL
         AND m.content LIKE '[[acuerdo:aceptado|ACUERDO|%'
         AND ((c.participant_a = NEW.created_by AND c.participant_b = NEW.professional_user_id)
           OR (c.participant_b = NEW.created_by AND c.participant_a = NEW.professional_user_id))
     ) THEN
    RETURN NEW;
  END IF;

  IF public.solicitud_texto_basura(NEW.requester_name) THEN falta := falta || 'nombre'::text; END IF;
  IF NOT public.solicitud_contacto_valido(NEW.requester_contact) THEN falta := falta || 'contacto'::text; END IF;
  IF NOT public.solicitud_fecha_valida(NEW.event_date) THEN falta := falta || 'fecha'::text; END IF;
  IF length(regexp_replace(COALESCE(NEW.event_location, ''), '[^[:alpha:]]', '', 'g')) < 3
     OR public.solicitud_texto_basura(NEW.event_location) THEN falta := falta || 'lugar'::text; END IF;
  IF desc_ !~ '\[Personas: [^]]+\]' THEN falta := falta || 'personas'::text; END IF;
  IF desc_ !~ '\[Horario: [^]]{4,}\]' OR desc_ !~ '\[Horario: [^]]*[0-9][^]]*\]' THEN falta := falta || 'horario'::text; END IF;

  IF array_length(falta, 1) > 0 THEN
    RAISE EXCEPTION 'SOLICITUD_INCOMPLETA:%', array_to_string(falta, ',')
      USING HINT = 'Sin todos los datos no se manda nada a ningún profesional';
  END IF;

  IF quien IS NOT NULL AND NOT autorregistro AND NOT public.es_organizador(quien) THEN
    RAISE EXCEPTION 'NECESITAS_PERFIL_ORGANIZADOR'
      USING HINT = 'Para pedir un profesional crea antes un perfil de organizador (Empresa / Sala)';
  END IF;

  RETURN NEW;
END;
$function$;

