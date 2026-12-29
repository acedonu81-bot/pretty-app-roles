-- 29 dic 2026: el mes de prueba de Profesional cuesta 0 €. Un amigo en ese mes todavía no
-- paga, así que no da descuento a quien le invitó hasta su primer cobro. La oferta de Premium
-- (también 'trialing', pero con 6,99 € pagados) sigue contando.
CREATE OR REPLACE FUNCTION public.amigos_que_pagan(p_padrino uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT count(*)::int
  FROM public.referrals r
  JOIN public.suscripciones s ON s.user_id = r.invitee_user_id
  LEFT JOIN public.suscripciones yo ON yo.user_id = p_padrino
  WHERE r.inviter_user_id = p_padrino
    AND s.estado IN ('active', 'trialing', 'past_due')
    AND NOT (s.estado = 'trialing' AND s.plan = 'starter')
    -- Para APLICAR el descuento hacen falta las dos huellas y que sean distintas:
    -- si alguna no se conoce, no se puede comprobar y no cuenta.
    AND s.tarjeta_huella IS NOT NULL
    AND yo.tarjeta_huella IS NOT NULL
    AND s.tarjeta_huella <> yo.tarjeta_huella;
$$;

CREATE OR REPLACE FUNCTION public.mis_referidos()
RETURNS TABLE(invitados integer, pagando integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT count(*)::int FROM public.referrals WHERE inviter_user_id = auth.uid()),
    -- Solo informativo (quien está en Esencial aún no tiene huella): amigos que pagan
    -- con tarjeta conocida y distinta de la suya si la suya se conoce. El descuento
    -- real lo decide amigos_que_pagan() en el webhook.
    (SELECT count(*)::int
       FROM public.referrals r
       JOIN public.suscripciones s ON s.user_id = r.invitee_user_id
       LEFT JOIN public.suscripciones yo ON yo.user_id = auth.uid()
      WHERE r.inviter_user_id = auth.uid()
        AND s.estado IN ('active', 'trialing', 'past_due')
        AND NOT (s.estado = 'trialing' AND s.plan = 'starter')
        AND s.tarjeta_huella IS NOT NULL
        AND (yo.tarjeta_huella IS NULL OR s.tarjeta_huella <> yo.tarjeta_huella));
$$;
