-- 31 dic 2026 (Daniel): solo los DJs y discos móviles necesitan plan para contestar a clientes
-- y apuntarse a ofertas. El resto de oficios lo hace sin plan. El bloqueo del 2 dic
-- (20261202140000) se aplicaba a todo el nivel base sin mirar el oficio.
-- De aquí beben solo_con_plan(), yo_solo_con_plan(), mis_ofertas_mes(), el tope de ofertas y
-- los trabajos de Comunidad. Se mira a la persona, no una sola ficha: quien tiene una de DJ
-- sigue necesitando plan. Mismos oficios que ROLES_CON_PLAN en src/lib/ventajasPlan.ts.
CREATE OR REPLACE FUNCTION public.limite_ofertas_mes(p_profile uuid)
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.plan_para_limites(p.id, p.subscription_tier) <> 'free' THEN NULL
    WHEN o.oficios && ARRAY['dj', 'disco-movil'] THEN 0
    -- Sin oficio elegido, o solo cliente/organizador: como hasta ahora.
    WHEN o.oficios <@ ARRAY['pending', 'empresario', 'particular', 'local_eventos', 'organizador'] THEN 0
    ELSE NULL
  END
  FROM public.profiles p
  CROSS JOIN LATERAL (
    SELECT coalesce(array_agg(r.oficio) FILTER (WHERE r.oficio <> ''), '{}'::text[]) AS oficios
      FROM public.profiles x
     CROSS JOIN LATERAL unnest(coalesce(x.roles, '{}'::text[]) || coalesce(x.role, '')) AS r(oficio)
     WHERE x.id = p.id OR x.user_id = p.user_id
  ) o
  WHERE p.id = p_profile;
$$;
REVOKE ALL ON FUNCTION public.limite_ofertas_mes(uuid) FROM PUBLIC, anon, authenticated;
