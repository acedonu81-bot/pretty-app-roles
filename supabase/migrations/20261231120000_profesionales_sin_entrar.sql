-- 31 dic 2026: a quien lleva 60 días sin entrar le llegan las solicitudes el último.
-- Dice cuáles de estos usuarios no han dado señales en p_dias. Cuenta cualquier señal: iniciar
-- sesión, usar la web con la sesión abierta o escribir. Un alta reciente cuenta como actividad.
CREATE OR REPLACE FUNCTION public.profesionales_sin_entrar(p_users uuid[], p_dias integer)
RETURNS TABLE (user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $$
  SELECT u.id FROM auth.users u
   WHERE u.id = ANY (p_users)
     AND greatest(u.created_at, u.last_sign_in_at) < now() - make_interval(days => p_dias)
     AND NOT EXISTS (SELECT 1 FROM auth.sessions s WHERE s.user_id = u.id AND s.updated_at >= now() - make_interval(days => p_dias))
     AND NOT EXISTS (SELECT 1 FROM public.analytics_events a WHERE a.user_id = u.id AND a.created_at >= now() - make_interval(days => p_dias))
     AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.sender_id = u.id AND m.created_at >= now() - make_interval(days => p_dias));
$$;
REVOKE ALL ON FUNCTION public.profesionales_sin_entrar(uuid[], integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profesionales_sin_entrar(uuid[], integer) TO service_role;
