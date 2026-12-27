-- Compras de Apple dentro de la app de iPhone (27 dic 2026).
-- Solo escribe el servidor, después de comprobar la firma de Apple. El plan del perfil es el
-- mayor entre lo que se paga en la web (suscripciones), en Apple y lo regalado.

CREATE TABLE IF NOT EXISTS public.apple_suscripciones (
  original_transaction_id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  producto text NOT NULL,
  plan text NOT NULL CHECK (plan IN ('starter', 'business')),
  ciclo text NOT NULL CHECK (ciclo IN ('mensual', 'anual')),
  expira_at timestamptz NOT NULL,
  revocada_at timestamptz,
  renueva boolean NOT NULL DEFAULT true,
  entorno text NOT NULL,
  -- La transacción más reciente manda; dentro de la misma, la firma más nueva.
  comprada_at timestamptz NOT NULL,
  firmada_at timestamptz NOT NULL,
  -- Plan que tenía antes de pagar en Apple (p. ej. uno puesto a mano): al caducar vuelve a él.
  tier_previo text NOT NULL DEFAULT 'free',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS apple_suscripciones_user_idx ON public.apple_suscripciones (user_id);
ALTER TABLE public.apple_suscripciones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "apple_suscripciones: dueño o admin leen" ON public.apple_suscripciones FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.has_role((SELECT auth.uid()), 'admin'));
REVOKE ALL ON public.apple_suscripciones FROM anon, authenticated;
GRANT SELECT ON public.apple_suscripciones TO authenticated;
GRANT ALL ON public.apple_suscripciones TO service_role;

-- Reembolsos, sin datos personales y sin borrarse con la cuenta: así nadie presenta en otra
-- cuenta un recibo antiguo de algo que Apple ya le devolvió.
CREATE TABLE IF NOT EXISTS public.apple_reembolsos (
  original_transaction_id text PRIMARY KEY,
  comprada_at timestamptz NOT NULL,
  firmada_at timestamptz NOT NULL
);
ALTER TABLE public.apple_reembolsos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.apple_reembolsos FROM anon, authenticated;
GRANT ALL ON public.apple_reembolsos TO service_role;

-- Plan de Apple en vigor, o NULL.
CREATE OR REPLACE FUNCTION public.plan_apple(p_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT plan FROM public.apple_suscripciones
  WHERE user_id = p_user AND revocada_at IS NULL AND expira_at > now()
  ORDER BY (plan = 'business') DESC LIMIT 1;
$$;

-- Lo que paga hoy, en la web o en Apple (el mayor), o NULL.
CREATE OR REPLACE FUNCTION public.plan_pagado(p_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT plan FROM (
    SELECT coalesce(s.plan, 'business') AS plan FROM public.suscripciones s
      WHERE s.user_id = p_user AND s.estado IN ('active', 'trialing', 'past_due')
    UNION ALL
    SELECT public.plan_apple(p_user)
  ) t WHERE plan IS NOT NULL ORDER BY (plan = 'business') DESC LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.recalcular_plan(p_user uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_plan text := public.plan_pagado(p_user);
BEGIN
  IF v_plan IS NULL THEN
    SELECT tier_previo INTO v_plan FROM public.apple_suscripciones
      WHERE user_id = p_user ORDER BY firmada_at DESC LIMIT 1;
    v_plan := coalesce(v_plan, 'free');
  END IF;
  -- Regalo de Premium en curso: igual que en stripe-webhook.
  IF v_plan = 'business' THEN
    DELETE FROM public.premium_regalos WHERE user_id = p_user;
  ELSE
    UPDATE public.premium_regalos SET tier_previo = v_plan WHERE user_id = p_user;
    IF FOUND THEN RETURN 'business'; END IF;
  END IF;
  UPDATE public.profiles SET subscription_tier = v_plan
    WHERE user_id = p_user AND subscription_tier IS DISTINCT FROM v_plan;
  RETURN v_plan;
END;
$$;

-- p_user: quien presenta la compra; NULL si es un aviso de Apple (se busca su dueño).
-- p_token: la cuenta de XPEAK con la que se compró (appAccountToken).
CREATE OR REPLACE FUNCTION public.guardar_compra_apple(
  p_user uuid, p_token uuid, p_original text, p_producto text, p_plan text, p_ciclo text,
  p_expira timestamptz, p_revocada timestamptz, p_renueva boolean, p_entorno text, p_comprada timestamptz, p_firmada timestamptz)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_fila public.apple_suscripciones%ROWTYPE;
  v_user uuid;
  v_previo text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('apple:' || p_original, 0));
  IF p_revocada IS NOT NULL THEN
    INSERT INTO public.apple_reembolsos AS a VALUES (p_original, p_comprada, p_firmada)
    ON CONFLICT (original_transaction_id) DO UPDATE SET comprada_at = excluded.comprada_at, firmada_at = excluded.firmada_at
      WHERE (excluded.comprada_at, excluded.firmada_at) > (a.comprada_at, a.firmada_at);
  -- Un recibo firmado antes del reembolso no vale. Si Apple lo anula, la firma nueva es posterior.
  ELSIF EXISTS (SELECT 1 FROM public.apple_reembolsos a WHERE a.original_transaction_id = p_original
                AND (p_comprada, p_firmada) <= (a.comprada_at, a.firmada_at)) THEN
    RETURN 'viejo';
  END IF;
  SELECT * INTO v_fila FROM public.apple_suscripciones WHERE original_transaction_id = p_original;

  IF FOUND THEN
    IF p_user IS NOT NULL AND p_user <> v_fila.user_id THEN RETURN 'otra_cuenta'; END IF;
    IF (p_comprada, p_firmada) < (v_fila.comprada_at, v_fila.firmada_at) THEN RETURN 'viejo'; END IF;
    UPDATE public.apple_suscripciones SET producto = p_producto, plan = p_plan, ciclo = p_ciclo,
      expira_at = p_expira, revocada_at = p_revocada, renueva = coalesce(p_renueva, renueva),
      entorno = p_entorno, comprada_at = p_comprada, firmada_at = p_firmada, updated_at = now()
      WHERE original_transaction_id = p_original;
    PERFORM public.recalcular_plan(v_fila.user_id);
    RETURN 'ok';
  END IF;

  -- La cuenta con la que se compró manda. Si ya se borró, la puede recuperar quien la presenta.
  IF p_token IS NOT NULL AND EXISTS (SELECT 1 FROM auth.users WHERE id = p_token) THEN
    IF p_user IS NOT NULL AND p_user <> p_token THEN RETURN 'otra_cuenta'; END IF;
    v_user := p_token;
  ELSE
    v_user := p_user;
  END IF;
  IF v_user IS NULL THEN RETURN 'sin_cuenta'; END IF;

  IF public.plan_pagado(v_user) IS NOT NULL THEN
    v_previo := 'free';
  ELSE
    SELECT a.tier_previo INTO v_previo FROM public.apple_suscripciones a WHERE a.user_id = v_user ORDER BY a.firmada_at DESC LIMIT 1;
    IF v_previo IS NULL THEN SELECT r.tier_previo INTO v_previo FROM public.premium_regalos r WHERE r.user_id = v_user; END IF;
    IF v_previo IS NULL THEN SELECT p.subscription_tier INTO v_previo FROM public.profiles p WHERE p.user_id = v_user LIMIT 1; END IF;
  END IF;

  INSERT INTO public.apple_suscripciones (original_transaction_id, user_id, producto, plan, ciclo, expira_at,
    revocada_at, renueva, entorno, comprada_at, firmada_at, tier_previo)
  VALUES (p_original, v_user, p_producto, p_plan, p_ciclo, p_expira, p_revocada, coalesce(p_renueva, true),
    p_entorno, p_comprada, p_firmada, coalesce(v_previo, 'free'));
  PERFORM public.recalcular_plan(v_user);
  RETURN 'ok';
END;
$$;

-- El regalo de Directo, al acabar, tampoco baja a quien paga en Apple.
CREATE OR REPLACE FUNCTION public.revertir_premium_regalado()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  r record;
  n int := 0;
BEGIN
  FOR r IN SELECT g.user_id, g.tier_previo FROM public.premium_regalos g WHERE g.hasta < now() FOR UPDATE LOOP
    UPDATE public.profiles SET subscription_tier = coalesce(public.plan_pagado(r.user_id), r.tier_previo, 'free')
      WHERE user_id = r.user_id AND subscription_tier = 'business';
    DELETE FROM public.premium_regalos WHERE user_id = r.user_id;
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;

-- Si el aviso de caducidad de Apple no llega, cada hora se repasan las que acaban de vencer.
CREATE OR REPLACE FUNCTION public.repasar_apple_caducadas()
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT count(public.recalcular_plan(u.user_id))::int FROM (
    SELECT DISTINCT user_id FROM public.apple_suscripciones
    WHERE expira_at < now() AND expira_at > now() - interval '3 days') u;
$$;

REVOKE ALL ON FUNCTION public.plan_apple(uuid), public.plan_pagado(uuid), public.recalcular_plan(uuid),
  public.guardar_compra_apple(uuid, uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, timestamptz),
  public.revertir_premium_regalado(), public.repasar_apple_caducadas() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.plan_apple(uuid), public.plan_pagado(uuid), public.recalcular_plan(uuid),
  public.guardar_compra_apple(uuid, uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, timestamptz),
  public.revertir_premium_regalado(), public.repasar_apple_caducadas() TO service_role;

SELECT cron.schedule('xpeak-apple-caducadas', '35 * * * *', $c$SELECT public.repasar_apple_caducadas()$c$);
