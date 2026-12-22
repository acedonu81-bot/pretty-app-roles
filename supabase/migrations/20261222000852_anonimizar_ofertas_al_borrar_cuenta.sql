SET LOCAL lock_timeout = '3s';

-- Al borrarse una cuenta: sus solicitudes y ofertas pierden los datos personales del cliente,
-- lo que seguía abierto se cierra y no se avisa a más profesionales.
-- Se conservan fecha, servicio y precio para el historial del profesional.
-- event_requests.client_user_id es text y, como reparto_cola y solicitud_texto_completo,
-- no tiene FK a auth.users.
CREATE OR REPLACE FUNCTION public.anonimizar_solicitudes_al_borrar_cuenta() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  DELETE FROM public.reparto_cola WHERE created_by = OLD.id;
  DELETE FROM public.solicitud_texto_completo WHERE created_by = OLD.id;
  UPDATE public.flash_bookings
     SET requester_name = 'Cliente eliminado', requester_contact = '',
         event_description = NULL, event_location = NULL, exact_address = NULL,
         status = CASE WHEN status IN ('pending', 'disponible') THEN 'cancelled' ELSE status END
   WHERE created_by = OLD.id;

  DELETE FROM public.avisos_oferta_diferidos a USING public.event_requests r
   WHERE r.id = a.request_id AND r.client_user_id = OLD.id::text;
  UPDATE public.event_requests
     SET client_name = 'Cliente eliminado', contact_email = NULL, contact_phone = NULL,
         description = NULL, exact_address = NULL, status = 'closed', client_user_id = NULL
   WHERE client_user_id = OLD.id::text;
  RETURN OLD;
END $$;
