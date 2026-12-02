-- 2 dic 2026 (decisión de Daniel): el nivel base (ni fundador ni de pago) no se apunta
-- a ofertas de organizadores en ningún sitio, no solo los DJ de Madrid. Las ve, pero
-- para apuntarse necesita un plan. Como solo_con_plan() usa esta misma función, el
-- nivel base tampoco contesta "Sí, puedo" a solicitudes de particulares: base = mirar,
-- Profesional = trabajar. Base: 20261201120000 (rama de Madrid) y 20261201180000.
-- Para reabrir, devolver 1 en la rama ELSE.

CREATE OR REPLACE FUNCTION public.limite_ofertas_mes(p_profile uuid)
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.plan_para_limites(p.id, p.subscription_tier) <> 'free' THEN NULL
    ELSE 0
  END
  FROM public.profiles p
  WHERE p.id = p_profile;
$$;
REVOKE ALL ON FUNCTION public.limite_ofertas_mes(uuid) FROM PUBLIC, anon, authenticated;
