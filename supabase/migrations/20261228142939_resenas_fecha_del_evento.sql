-- Las reseñas guardan solas la fecha del evento (28 dic 2026).
--
-- La portada enseña "Reserva en XPEAK, evento del…", pero los formularios de la
-- app no mandaban la fecha: solo salía en las escritas desde el correo. Se pone
-- aquí, al guardar, para que valga en todos los formularios (y en las apps ya
-- instaladas) y para que la fecha salga del trabajo real, no de quien escribe.

SET LOCAL lock_timeout = '3s';

-- Fecha del trabajo entre dos personas: el último ya celebrado y, si todavía no
-- hay ninguno, el más próximo. Mismas tres vías que dejan escribir la reseña:
-- reserva aceptada, solicitud contratada y "sí" de las dos partes.
CREATE OR REPLACE FUNCTION public.fecha_trabajo_entre(p_autor uuid, p_valorado uuid)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  WITH doble_si AS (
    SELECT yo.origen, yo.origen_id
      FROM public.acuerdo_respuestas yo
      JOIN public.acuerdo_respuestas el ON el.origen = yo.origen AND el.origen_id = yo.origen_id
     WHERE yo.user_id = p_autor AND el.user_id = p_valorado
       AND yo.respuesta = 'si' AND el.respuesta = 'si'
  ), trabajos AS (
    SELECT fb.event_date AS fecha
      FROM public.flash_bookings fb
     WHERE ((fb.created_by = p_autor AND fb.professional_user_id = p_valorado)
         OR (fb.created_by = p_valorado AND fb.professional_user_id = p_autor))
       AND (fb.status IN ('accepted', 'confirmed', 'completed')
         OR fb.id IN (SELECT origen_id FROM doble_si WHERE origen = 'flash'))
    UNION ALL
    SELECT q.event_date
      FROM public.event_request_responses e
      JOIN public.event_requests q ON q.id = e.request_id
     WHERE ((q.client_user_id = p_autor::text AND e.professional_user_id = p_valorado)
         OR (q.client_user_id = p_valorado::text AND e.professional_user_id = p_autor))
       AND (e.hired_at IS NOT NULL
         OR e.id IN (SELECT origen_id FROM doble_si WHERE origen = 'solicitud'))
  ), validas AS (
    SELECT fecha, to_char(now() AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD') AS hoy
      FROM trabajos WHERE fecha ~ '^\d{4}-\d{2}-\d{2}$'
  )
  SELECT COALESCE(max(fecha) FILTER (WHERE fecha <= hoy), min(fecha)) FROM validas;
$$;
REVOKE ALL ON FUNCTION public.fecha_trabajo_entre(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.resena_pone_fecha_evento() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.event_date IS NULL AND NEW.reviewer_id IS NOT NULL AND NEW.reviewed_user_id IS NOT NULL THEN
    NEW.event_date := public.fecha_trabajo_entre(NEW.reviewer_id, NEW.reviewed_user_id);
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Una reseña no se pierde nunca por no encontrar su fecha.
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.resena_pone_fecha_evento() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_resena_pone_fecha_evento ON public.reviews;
CREATE TRIGGER trg_resena_pone_fecha_evento BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.resena_pone_fecha_evento();
