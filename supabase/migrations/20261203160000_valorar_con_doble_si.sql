-- "¿Hiciste el servicio?" tras la fecha del evento (3 dic 2026, XDS 81,8).
-- Si las DOS partes de un mismo evento contestan Sí en acuerdo_respuestas,
-- pueden valorarse aunque no hubiera contratación formal. Sin tocar estados
-- de flash_bookings ni hired_at: así no salta ningún aviso de "te han contratado".
-- NO aplicar con `supabase db push`.

-- ¿El usuario actual y p_otro dijeron los dos Sí sobre el mismo evento?
CREATE OR REPLACE FUNCTION public.acuerdo_doble_si(p_otro uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
      FROM public.acuerdo_respuestas yo
      JOIN public.acuerdo_respuestas el
        ON el.origen = yo.origen AND el.origen_id = yo.origen_id
     WHERE yo.user_id = (SELECT auth.uid())
       AND el.user_id = p_otro
       AND yo.user_id <> el.user_id
       AND yo.respuesta = 'si' AND el.respuesta = 'si'
  );
$$;
REVOKE ALL ON FUNCTION public.acuerdo_doble_si(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.acuerdo_doble_si(uuid) TO authenticated;

-- Permisiva: se suma (OR) a las vías de valoración que ya había.
DROP POLICY IF EXISTS reviews_insert_acuerdo_doble_si ON public.reviews;
CREATE POLICY reviews_insert_acuerdo_doble_si ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    reviewer_id = (SELECT auth.uid())
    AND reviewed_user_id <> (SELECT auth.uid())
    AND public.acuerdo_doble_si(reviewed_user_id)
  );
