-- 1 dic 2026 (decisión de Daniel): en Madrid, el DJ en nivel base (ni fundador ni de
-- pago) VE todas las solicitudes, también las de particulares, pero no puede decir
-- "Sí, puedo": para contestar necesita un plan. Rechazar sí puede. Misma regla que
-- limite_ofertas_mes() = 0 (migración 20261201120000), para no tener dos definiciones
-- de "DJ base de Madrid". Para reabrir, devolver 1 en la rama de Madrid de esa función.

-- ¿Este usuario solo puede contestar con plan? (su perfil principal tiene tope 0)
CREATE OR REPLACE FUNCTION public.solo_con_plan(p_user uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE((
    SELECT public.limite_ofertas_mes(p.id) = 0
      FROM public.profiles p
     WHERE p.user_id = p_user
     ORDER BY p.is_primary DESC, p.created_at
     LIMIT 1), false);
$$;
REVOKE ALL ON FUNCTION public.solo_con_plan(uuid) FROM PUBLIC, anon, authenticated;

-- Para el reparto (particular-solicitud, clave de servicio): de una lista de
-- profesionales, cuáles solo pueden contestar con plan.
CREATE OR REPLACE FUNCTION public.profesionales_solo_con_plan(p_users uuid[])
RETURNS TABLE(user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT u FROM unnest(p_users) AS u WHERE public.solo_con_plan(u);
$$;
REVOKE ALL ON FUNCTION public.profesionales_solo_con_plan(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profesionales_solo_con_plan(uuid[]) TO service_role;

-- Guardia del profesional sobre su solicitud: se añade el bloqueo de "Sí, puedo".
CREATE OR REPLACE FUNCTION public.guarda_estado_flash_profesional()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user = 'authenticated'
     AND auth.uid() = OLD.professional_user_id
     AND auth.uid() IS DISTINCT FROM OLD.created_by
     AND NOT public.es_admin() THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       AND NEW.status IN ('confirmed', 'completed', 'accepted', 'closed') THEN
      RAISE EXCEPTION 'El acuerdo se cierra en el chat, no desde la solicitud';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND public.solo_con_plan(auth.uid()) THEN
      RAISE EXCEPTION 'solicitudes_madrid_sin_plan' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.agreed_price IS DISTINCT FROM OLD.agreed_price THEN
      RAISE EXCEPTION 'El precio se acuerda en el chat';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND NEW.source = 'particular' AND NEW.precio_orientativo IS NULL THEN
      RAISE EXCEPTION 'Pon tu precio "desde": el cliente compara precios';
    END IF;
    IF NEW.professional_note IS DISTINCT FROM OLD.professional_note
       AND char_length(COALESCE(NEW.professional_note, '')) > 140 THEN
      RAISE EXCEPTION 'La nota puede tener como mucho 140 caracteres';
    END IF;
  END IF;
  RETURN NEW;
END $function$;
