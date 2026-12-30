-- 29 dic 2026: mes de prueba de Profesional y Premium (0 € hoy, cuota a los 30 días).
-- 1) Una tarjeta, una prueba: aunque se cambie de cuenta o se borre la anterior.
-- 2) Un amigo invitado cuenta para el descuento solo cuando ha pagado de verdad.

ALTER TABLE public.suscripciones
  ADD COLUMN IF NOT EXISTS primer_pago_at timestamptz,
  ADD COLUMN IF NOT EXISTS prueba_rechazada_at timestamptz;

-- Quien ya tenía plan antes de existir la prueba pagó al contratarlo. La fecha límite evita que,
-- si esto se vuelve a ejecutar, se dé por pagada una prueba; los demás los apunta stripe-webhook.
UPDATE public.suscripciones SET primer_pago_at = stripe_evento_at
 WHERE primer_pago_at IS NULL AND stripe_subscription_id IS NOT NULL
   AND estado IN ('active', 'past_due', 'canceled')
   AND stripe_evento_at < timestamptz '2026-12-29T19:00:00Z';

-- Sin clave ajena a auth.users a propósito: tiene que sobrevivir a la baja de la cuenta.
-- Solo guarda la huella que da Stripe (no es el número de la tarjeta).
CREATE TABLE IF NOT EXISTS public.tarjetas_usadas (
  huella text PRIMARY KEY,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.tarjetas_usadas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tarjetas_usadas FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.tarjetas_usadas TO service_role;

INSERT INTO public.tarjetas_usadas (huella, user_id)
SELECT tarjeta_huella, user_id FROM public.suscripciones WHERE tarjeta_huella IS NOT NULL
ON CONFLICT DO NOTHING;

-- Apunta la tarjeta a nombre de esta cuenta. false = ya la usó otra. La clave primaria
-- resuelve dos altas a la vez con la misma tarjeta: solo una se la queda.
CREATE OR REPLACE FUNCTION public.apuntar_tarjeta(p_huella text, p_user uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.tarjetas_usadas (huella, user_id) VALUES (p_huella, p_user) ON CONFLICT DO NOTHING;
  RETURN (SELECT t.user_id = p_user FROM public.tarjetas_usadas t WHERE t.huella = p_huella);
END;
$$;
REVOKE ALL ON FUNCTION public.apuntar_tarjeta(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apuntar_tarjeta(text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.amigos_que_pagan(p_padrino uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT count(*)::int
  FROM public.referrals r
  JOIN public.suscripciones s ON s.user_id = r.invitee_user_id
  LEFT JOIN public.suscripciones yo ON yo.user_id = p_padrino
  WHERE r.inviter_user_id = p_padrino
    AND s.estado IN ('active', 'trialing', 'past_due')
    AND s.primer_pago_at IS NOT NULL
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
        AND s.primer_pago_at IS NOT NULL
        AND s.tarjeta_huella IS NOT NULL
        AND (yo.tarjeta_huella IS NULL OR s.tarjeta_huella <> yo.tarjeta_huella));
$$;
