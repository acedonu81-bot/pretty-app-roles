SET LOCAL lock_timeout = '3s';

-- 1. Reseñas: solo en tu nombre y siempre sin aprobar
CREATE POLICY "reviews: propia y sin aprobar" ON public.reviews
  AS RESTRICTIVE FOR INSERT TO anon, authenticated
  WITH CHECK (public.es_admin() OR (reviewer_id = (SELECT auth.uid()) AND approved IS NOT TRUE));

-- 2. Mensajes: desde la app solo se puede marcar leído o borrar
REVOKE UPDATE ON public.messages FROM anon, authenticated;
GRANT UPDATE (read, deleted_at) ON public.messages TO authenticated;

-- 3. Conversaciones: no se pueden cambiar los participantes
REVOKE UPDATE ON public.conversations FROM anon, authenticated;
GRANT UPDATE (last_message_at, deleted_by_a, deleted_by_b) ON public.conversations TO authenticated;

-- 4. Reservas: nacen pendientes ('declined' lo pone solo auto_respond_seed_booking) y no se reasignan
CREATE POLICY "flash_bookings: nace pendiente" ON public.flash_bookings
  AS RESTRICTIVE FOR INSERT TO anon, authenticated
  WITH CHECK (public.es_admin() OR status IN ('pending', 'declined'));
REVOKE UPDATE ON public.flash_bookings FROM anon, authenticated;
GRANT UPDATE (status, precio_orientativo, professional_note, professional_name, professional_user_id)
  ON public.flash_bookings TO authenticated;

-- 5. Ofertas: solo quien publica la oferta puede elegir o contratar
CREATE OR REPLACE FUNCTION public.solo_organizador_contrata() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF (SELECT auth.uid()) IS NULL OR public.es_admin() THEN RETURN NEW; END IF;
  IF EXISTS (SELECT 1 FROM public.event_requests r
             WHERE r.id = NEW.request_id AND r.client_user_id = (SELECT auth.uid())::text) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.hired_at IS NOT NULL OR NEW.chosen_at IS NOT NULL THEN
      RAISE EXCEPTION 'solo_el_organizador_contrata' USING ERRCODE = 'P0001';
    END IF;
  ELSIF (NEW.chosen_at IS DISTINCT FROM OLD.chosen_at AND NEW.chosen_at IS NOT NULL)
     OR (NEW.hired_at IS DISTINCT FROM OLD.hired_at AND OLD.chosen_at IS NULL) THEN
    -- El profesional solo puede aceptar (hired_at) o rechazar (chosen_at a NULL)
    -- si el organizador ya lo preseleccionó
    RAISE EXCEPTION 'solo_el_organizador_contrata' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.solo_organizador_contrata() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_solo_organizador_contrata BEFORE INSERT OR UPDATE ON public.event_request_responses
  FOR EACH ROW EXECUTE FUNCTION public.solo_organizador_contrata();
