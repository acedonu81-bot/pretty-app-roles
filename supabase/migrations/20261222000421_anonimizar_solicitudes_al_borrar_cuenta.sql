SET LOCAL lock_timeout = '3s';

-- Al borrarse una cuenta, sus solicitudes pierden los datos personales del cliente.
-- Se conservan la fecha, el servicio, el estado y el precio para el historial del profesional.
-- solicitud_texto_completo y reparto_cola guardan copias y no tienen FK a auth.users.
CREATE OR REPLACE FUNCTION public.anonimizar_solicitudes_al_borrar_cuenta() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  DELETE FROM public.reparto_cola WHERE created_by = OLD.id;
  DELETE FROM public.solicitud_texto_completo WHERE created_by = OLD.id;
  UPDATE public.flash_bookings
     SET requester_name = 'Cliente eliminado', requester_contact = '',
         event_description = NULL, event_location = NULL, exact_address = NULL
   WHERE created_by = OLD.id;
  RETURN OLD;
END $$;
REVOKE EXECUTE ON FUNCTION public.anonimizar_solicitudes_al_borrar_cuenta() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER anonimizar_solicitudes_al_borrar_cuenta BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.anonimizar_solicitudes_al_borrar_cuenta();
