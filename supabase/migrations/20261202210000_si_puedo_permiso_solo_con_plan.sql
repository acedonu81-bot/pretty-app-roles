-- "Sí, puedo" roto para todos los profesionales desde el 1 dic (~16:50).
--
-- guarda_estado_flash_profesional() es SECURITY INVOKER (tiene que serlo: usa
-- current_user = 'authenticated' para saber si quien cambia la fila es el
-- profesional) y llamaba a solo_con_plan(uuid), a la que se le quitó EXECUTE a
-- authenticated en 20261201180000. Resultado: cualquier paso a 'disponible'
-- fallaba con "permission denied for function solo_con_plan" (403), con plan
-- o sin él. Lo destapó Alvany Music (Premium) el 2 dic.
--
-- No se devuelve EXECUTE sobre solo_con_plan(uuid): dejaría consultar el plan
-- de cualquier usuario. En su lugar, una envoltura sin argumentos que solo
-- mira a quien llama.
--
-- Segundo fallo, del 2 dic 14:00 (20261202140000): limite_ofertas_mes()
-- devuelve NULL para los planes de pago ("sin límite"), y NULL = 0 es NULL,
-- que el COALESCE(..., true) convertía en "solo con plan". Todo Profesional y
-- Premium salía como nivel base: no podía decir "Sí, puedo" y el reparto de
-- particular-solicitud lo metía en el escaparate. IS NOT DISTINCT FROM 0 deja
-- NULL (pago) en false; sin perfil sigue siendo true (cerrado por defecto).

CREATE OR REPLACE FUNCTION public.solo_con_plan(p_user uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE((
    SELECT public.limite_ofertas_mes(p.id) IS NOT DISTINCT FROM 0
      FROM public.profiles p
     WHERE p.user_id = p_user
     ORDER BY p.is_primary DESC, p.created_at
     LIMIT 1), true);
$$;
REVOKE ALL ON FUNCTION public.solo_con_plan(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.yo_solo_con_plan()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT public.solo_con_plan(auth.uid()); $$;

REVOKE ALL ON FUNCTION public.yo_solo_con_plan() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.yo_solo_con_plan() TO authenticated, service_role;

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
       AND public.yo_solo_con_plan() THEN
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
