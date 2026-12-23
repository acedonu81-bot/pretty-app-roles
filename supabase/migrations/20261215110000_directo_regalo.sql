-- 15 dic 2026: regalo de los 1000 puntos de directo.
-- Primera entrega: 2 meses de Premium (tier 'business') + insignia «Rey del directo».
-- Entregas siguientes: descuento en el plan anual (se aplica a mano en Stripe).
-- El contador de puntos se reinicia tras cada entrega (solo cuentan los apuntes posteriores).
-- Todo lo que cambia el plan o la insignia pasa por funciones SECURITY DEFINER de admin.

-- 1) Insignia. Columna protegida: un usuario NO puede escribirla desde el cliente.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS rey_directo boolean NOT NULL DEFAULT false;
-- Defensivo e idempotente: profiles ya tiene SELECT a nivel de tabla para anon y authenticated
-- (comprobado en producción); la ficha pública necesita leer esta columna.
GRANT SELECT (rey_directo) ON public.profiles TO anon, authenticated;

-- Se vuelve a crear protect_privileged_fields() con TODOS los campos que ya protegía
-- (definición vigente: 20260916100400_proteger_response_bucket.sql) más rey_directo.
-- Quien escribe con service_role / cron (auth.uid() NULL) y los admin pasan sin pinnear;
-- admin_entregar_regalo_directo y revertir_premium_regalado entran por ahí (admin / cron).
CREATE OR REPLACE FUNCTION public.protect_privileged_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    NEW.is_verified := OLD.is_verified;
    NEW.is_premium := OLD.is_premium;
    NEW.subscription_tier := OLD.subscription_tier;
    -- Prevent professional role changes without admin approval
    NEW.role := OLD.role;
    -- Indicador "Responde en X": solo lo escribe el cron
    -- (response-bucket-recalc) vía service_role_key, nunca el propio dueño.
    NEW.response_bucket := OLD.response_bucket;
    -- Insignia «Rey del directo»: solo la pone admin_entregar_regalo_directo.
    NEW.rey_directo := OLD.rey_directo;
  END IF;
  RETURN NEW;
END;
$$;

-- El trigger de arriba es solo BEFORE UPDATE: sin esto, un usuario podría crearse una fila
-- (INSERT) con rey_directo = true. En INSERT de usuario normal se fuerza a false.
CREATE OR REPLACE FUNCTION public.profiles_rey_directo_insert()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    NEW.rey_directo := false;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_rey_directo_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS profiles_rey_directo_insert ON public.profiles;
CREATE TRIGGER profiles_rey_directo_insert
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_rey_directo_insert();

-- 2) Regalos entregados (user_id porque los puntos se cuentan por usuario).
CREATE TABLE IF NOT EXISTS public.directo_regalos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  user_id uuid NOT NULL,
  entregado_at timestamptz NOT NULL DEFAULT now(),
  tipo text NOT NULL CHECK (tipo IN ('premium_2_meses', 'descuento_anual'))
);
CREATE INDEX IF NOT EXISTS directo_regalos_user_idx ON public.directo_regalos (user_id, entregado_at DESC);
ALTER TABLE public.directo_regalos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.directo_regalos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.directo_regalos TO authenticated;
DROP POLICY IF EXISTS "directo_regalos: dueño o admin lee" ON public.directo_regalos;
CREATE POLICY "directo_regalos: dueño o admin lee" ON public.directo_regalos
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'));

-- 3) Premium regalado con fecha de fin (para devolver el plan anterior). Por USUARIO:
-- el plan se guarda en todos sus perfiles (igual que hace el stripe-webhook).
CREATE TABLE IF NOT EXISTS public.premium_regalos (
  user_id uuid PRIMARY KEY,
  tier_previo text,
  hasta timestamptz NOT NULL
);
ALTER TABLE public.premium_regalos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.premium_regalos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.premium_regalos TO authenticated;
DROP POLICY IF EXISTS "premium_regalos: admin lee" ON public.premium_regalos;
CREATE POLICY "premium_regalos: admin lee" ON public.premium_regalos
  FOR SELECT TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'));

-- 4) El contador se reinicia tras cada entrega: solo cuentan los apuntes posteriores a la
-- última entrega del usuario (0 entregas -> todos). Misma firma y mismas propiedades que la de Task 1.
CREATE OR REPLACE FUNCTION public.mis_puntos_directo()
RETURNS TABLE(total int, meta int, pendiente boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT s.t, 1000, s.t >= 1000
  FROM (SELECT coalesce(sum(d.puntos), 0)::int AS t
        FROM public.directo_puntos d
        WHERE d.user_id = auth.uid() AND NOT d.anulado
          AND d.created_at > coalesce(
                (SELECT max(r.entregado_at) FROM public.directo_regalos r WHERE r.user_id = auth.uid()),
                '-infinity'::timestamptz)) s;
$$;
REVOKE ALL ON FUNCTION public.mis_puntos_directo() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mis_puntos_directo() TO authenticated;

-- 5) Admin: quién tiene 1000 puntos o más sin entregar (un perfil por usuario: el principal).
CREATE OR REPLACE FUNCTION public.admin_regalos_pendientes()
RETURNS TABLE(profile_id uuid, user_id uuid, display_name text, total int)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
#variable_conflict use_column
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;
  RETURN QUERY
  SELECT pf.id, c.uid, pf.display_name, c.t
  FROM (SELECT d.user_id AS uid, sum(d.puntos)::int AS t
        FROM public.directo_puntos d
        WHERE NOT d.anulado
          AND d.created_at > coalesce(
                (SELECT max(r.entregado_at) FROM public.directo_regalos r WHERE r.user_id = d.user_id),
                '-infinity'::timestamptz)
        GROUP BY d.user_id
        HAVING sum(d.puntos) >= 1000) c
  CROSS JOIN LATERAL (SELECT p.id, p.display_name
                      FROM public.profiles p
                      WHERE p.user_id = c.uid
                      ORDER BY p.is_primary DESC NULLS LAST, p.created_at
                      LIMIT 1) pf
  ORDER BY c.t DESC, pf.display_name;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_regalos_pendientes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_regalos_pendientes() TO authenticated;

-- 5b) Admin: apuntes del ciclo actual de un usuario (para revisarlos y anular un directo falso).
CREATE OR REPLACE FUNCTION public.admin_apuntes_directo(p_user uuid)
RETURNS TABLE(id uuid, semana date, puntos int, anulado boolean, created_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
#variable_conflict use_column
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;
  RETURN QUERY
  SELECT d.id, d.semana, d.puntos, d.anulado, d.created_at
  FROM public.directo_puntos d
  WHERE d.user_id = p_user
    AND d.created_at > coalesce(
          (SELECT max(r.entregado_at) FROM public.directo_regalos r WHERE r.user_id = p_user),
          '-infinity'::timestamptz)
  ORDER BY d.semana DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_apuntes_directo(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_apuntes_directo(uuid) TO authenticated;

-- 6) Admin: entrega el regalo. Devuelve 'premium_aplicado', 'ya_premium_aplicar_en_stripe'
-- o 'descuento_anual'. Falla si el usuario no llega a 1000 puntos en su ciclo actual.
-- El regalo es por usuario: plan e insignia se aplican a TODOS sus perfiles.
CREATE OR REPLACE FUNCTION public.admin_entregar_regalo_directo(p_profile uuid)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_user uuid;
  v_tier text;
  v_total int;
  v_ultima timestamptz;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;

  SELECT p.user_id INTO v_user FROM public.profiles p WHERE p.id = p_profile;
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Perfil no encontrado';
  END IF;
  -- Bloquea las filas del usuario: dos clics seguidos no entregan dos veces.
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_user FOR UPDATE;
  -- Plan del usuario = el del perfil principal (como hace proteger_campos_al_crear_perfil).
  SELECT p.subscription_tier INTO v_tier
  FROM public.profiles p WHERE p.user_id = v_user
  ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1;

  SELECT max(r.entregado_at) INTO v_ultima FROM public.directo_regalos r WHERE r.user_id = v_user;
  SELECT coalesce(sum(d.puntos), 0)::int INTO v_total
  FROM public.directo_puntos d
  WHERE d.user_id = v_user AND NOT d.anulado
    AND d.created_at > coalesce(v_ultima, '-infinity'::timestamptz);
  IF v_total < 1000 THEN
    RAISE EXCEPTION 'El usuario solo tiene % puntos (hacen falta 1000)', v_total;
  END IF;

  -- Segunda entrega o posterior: descuento en el plan anual, sin tocar el plan.
  IF EXISTS (SELECT 1 FROM public.directo_regalos r WHERE r.user_id = v_user AND r.tipo = 'premium_2_meses') THEN
    INSERT INTO public.directo_regalos (profile_id, user_id, tipo) VALUES (p_profile, v_user, 'descuento_anual');
    UPDATE public.profiles SET rey_directo = true WHERE user_id = v_user;
    RETURN 'descuento_anual';
  END IF;

  -- Primera entrega.
  INSERT INTO public.directo_regalos (profile_id, user_id, tipo) VALUES (p_profile, v_user, 'premium_2_meses');

  IF v_tier IN ('business', 'premium', 'agency', 'elite') THEN
    -- Ya paga Premium: no se toca el plan; los 2 meses se aplican a mano en Stripe.
    UPDATE public.profiles SET rey_directo = true WHERE user_id = v_user;
    RETURN 'ya_premium_aplicar_en_stripe';
  END IF;

  INSERT INTO public.premium_regalos (user_id, tier_previo, hasta)
  VALUES (v_user, v_tier, now() + interval '2 months')
  ON CONFLICT (user_id) DO UPDATE
    SET hasta = greatest(now(), public.premium_regalos.hasta) + interval '2 months';
  UPDATE public.profiles SET subscription_tier = 'business', rey_directo = true WHERE user_id = v_user;
  RETURN 'premium_aplicado';
END;
$$;
REVOKE ALL ON FUNCTION public.admin_entregar_regalo_directo(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_entregar_regalo_directo(uuid) TO authenticated;

-- 7) Cuando acaba el regalo, los perfiles 'business' del usuario vuelven al plan anterior.
-- Nunca baja a quien paga: con suscripción en vigor (suscripciones.estado active, trialing o
-- past_due) nunca se le baja de lo que paga; Stripe es la fuente de verdad.
-- Solo la ejecuta el cron (postgres) o service_role: auth.uid() es NULL y el trigger la deja pasar.
CREATE OR REPLACE FUNCTION public.revertir_premium_regalado()
RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  r record;
  v_plan text;
  n int := 0;
BEGIN
  FOR r IN SELECT g.user_id, g.tier_previo FROM public.premium_regalos g WHERE g.hasta < now() FOR UPDATE LOOP
    -- Con suscripción en vigor manda Stripe: el perfil queda con el plan que paga (business se queda
    -- como está; un starter pasa a 'starter'). Sin suscripción vuelve al plan anterior.
    SELECT s.plan INTO v_plan FROM public.suscripciones s
    WHERE s.user_id = r.user_id AND s.estado IN ('active', 'trialing', 'past_due');
    IF FOUND THEN
      UPDATE public.profiles SET subscription_tier = coalesce(v_plan, 'business')
      WHERE user_id = r.user_id AND subscription_tier = 'business';
    ELSE
      UPDATE public.profiles SET subscription_tier = coalesce(r.tier_previo, 'free')
      WHERE user_id = r.user_id AND subscription_tier = 'business';
    END IF;
    DELETE FROM public.premium_regalos WHERE user_id = r.user_id;
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;
REVOKE ALL ON FUNCTION public.revertir_premium_regalado() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revertir_premium_regalado() TO service_role;

-- Diario a las 03:20 (hora del servidor). cron.schedule con nombre existente lo actualiza:
-- es idempotente.
SELECT cron.schedule('revertir-premium-regalado', '20 3 * * *',
  $$SELECT public.revertir_premium_regalado()$$);

/* COMPROBACIONES (no se han ejecutado: no hay Postgres local). Lanzar con execute_sql.
   Todo en BEGIN ... ROLLBACK. Sustituir <ADMIN_UID> por un admin real, <PERFIL_FREE> por un
   perfil con subscription_tier='free', <PERFIL_BUS> por uno con 'business' y <USER_x> por su user_id.
   Los apuntes de puntos se insertan a mano (puntos=100 x 10 semanas distintas).
   Como admin: SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
               SET LOCAL role authenticated;
   (para volver a postgres entre pasos: RESET role;)

   A) Con menos de 1000 puntos falla:
   BEGIN;
     SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT public.admin_entregar_regalo_directo('<PERFIL_FREE>');   -- ERROR: solo tiene 0 puntos
   ROLLBACK;

   B) Perfil free: tras entregar es business, con fila en premium_regalos y rey_directo.
   BEGIN;
     INSERT INTO directo_puntos (profile_id, user_id, semana, puntos)
       SELECT '<PERFIL_FREE>', '<USER_FREE>', (date '2026-01-05' + 7*g), 100 FROM generate_series(0,9) g;
     SELECT * FROM mis_puntos_directo();  -- (sin JWT devuelve 0; usar el bloque D para el usuario)
     SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT count(*) FROM admin_regalos_pendientes() WHERE profile_id='<PERFIL_FREE>';        -- 1
     SELECT public.admin_entregar_regalo_directo('<PERFIL_FREE>');                            -- premium_aplicado
     RESET role;
     SELECT subscription_tier, rey_directo FROM profiles WHERE id='<PERFIL_FREE>';            -- business, true
     SELECT tier_previo, hasta > now() + interval '59 days' FROM premium_regalos WHERE user_id='<USER_FREE>'; -- free, true
     SELECT count(*) FROM profiles WHERE user_id='<USER_FREE>' AND (subscription_tier<>'business' OR NOT rey_directo); -- 0 (todos los perfiles del usuario)
     SELECT tipo FROM directo_regalos WHERE profile_id='<PERFIL_FREE>';                       -- premium_2_meses
     SELECT count(*) FROM admin_regalos_pendientes() WHERE profile_id='<PERFIL_FREE>';        -- 0 (contador reiniciado; con JWT admin)
   ROLLBACK;

   C) Perfil ya business sin fila: el plan no se toca y no se crea premium_regalos.
   BEGIN;
     INSERT INTO directo_puntos (profile_id, user_id, semana, puntos)
       SELECT '<PERFIL_BUS>', '<USER_BUS>', (date '2026-01-05' + 7*g), 100 FROM generate_series(0,9) g;
     SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT public.admin_entregar_regalo_directo('<PERFIL_BUS>');  -- ya_premium_aplicar_en_stripe
     RESET role;
     SELECT subscription_tier, rey_directo FROM profiles WHERE id='<PERFIL_BUS>';  -- business, true
     SELECT count(*) FROM premium_regalos WHERE user_id='<USER_BUS>';              -- 0
   ROLLBACK;

   D) Segunda entrega: descuento_anual, sin tocar el plan, y mis_puntos_directo reinicia.
   BEGIN;
     INSERT INTO directo_puntos (profile_id, user_id, semana, puntos, created_at)
       SELECT '<PERFIL_FREE>', '<USER_FREE>', (date '2026-01-05' + 7*g), 100, now() - interval '1 day' FROM generate_series(0,9) g;
     SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT public.admin_entregar_regalo_directo('<PERFIL_FREE>');  -- premium_aplicado
     -- 10 apuntes nuevos DESPUÉS de la entrega (created_at posterior; semanas distintas):
     RESET role;
     INSERT INTO directo_puntos (profile_id, user_id, semana, puntos, created_at)
       SELECT '<PERFIL_FREE>', '<USER_FREE>', (date '2026-06-01' + 7*g), 100, now() + interval '1 hour' FROM generate_series(0,9) g;
     SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT public.admin_entregar_regalo_directo('<PERFIL_FREE>');  -- descuento_anual
     RESET role;
     SELECT subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';  -- business (sin cambio)
     SELECT count(*) FROM premium_regalos WHERE user_id='<USER_FREE>';  -- 1 (sin cambio)
     SELECT tipo FROM directo_regalos WHERE profile_id='<PERFIL_FREE>' ORDER BY entregado_at;  -- premium_2_meses, descuento_anual
   ROLLBACK;
   Nota: now() es constante dentro de la transacción; por eso el apunte "posterior" lleva created_at
   = now() + 1 hora (la entrega usa entregado_at = now()).

   E) Reversión: con hasta pasado vuelve a tier_previo; si el webhook borró la fila, no se revierte.
   BEGIN;
     UPDATE profiles SET subscription_tier='business' WHERE id='<PERFIL_FREE>';
     INSERT INTO premium_regalos VALUES ('<USER_FREE>', 'free', now() - interval '1 day');
     SELECT public.revertir_premium_regalado();                                   -- >= 1
     SELECT subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';             -- free
     SELECT count(*) FROM premium_regalos WHERE user_id='<USER_FREE>';             -- 0
     -- el webhook ya borró la fila (usuario pagando): no se toca nada
     UPDATE profiles SET subscription_tier='business' WHERE id='<PERFIL_FREE>';
     SELECT public.revertir_premium_regalado();                                   -- 0 (para este perfil)
     SELECT subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';             -- business
     -- caso: el usuario ya cambió a otro plan durante el regalo: tampoco se toca
     INSERT INTO premium_regalos VALUES ('<USER_FREE>', 'free', now() - interval '1 day');
     UPDATE profiles SET subscription_tier='premium' WHERE id='<PERFIL_FREE>';
     SELECT public.revertir_premium_regalado();
     SELECT subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';             -- premium
   ROLLBACK;

   E2) Con suscripción en vigor no se baja el plan (solo se borra la fila):
   BEGIN;
     UPDATE profiles SET subscription_tier='business' WHERE id='<PERFIL_FREE>';
     INSERT INTO premium_regalos VALUES ('<USER_FREE>', 'free', now() - interval '1 day');
     INSERT INTO suscripciones (user_id, stripe_customer_id, plan, estado) VALUES ('<USER_FREE>', 'cus_test_rollback', 'business', 'active');
     SELECT public.revertir_premium_regalado();
     SELECT subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';        -- business
     SELECT count(*) FROM premium_regalos WHERE user_id='<USER_FREE>';       -- 0
   ROLLBACK;

   H) Apuntes y anulación: admin_apuntes_directo('<USER_FREE>') lista el ciclo; tras
      admin_anular_puntos(<id>) el total baja 100 y puede salir de admin_regalos_pendientes().

   F) SEGURIDAD: un usuario normal no puede darse la insignia ni cambiar de plan (el trigger lo pisa).
   BEGIN;
     SELECT set_config('request.jwt.claims','{"sub":"<USER_FREE>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     UPDATE profiles SET rey_directo = true, subscription_tier = 'business' WHERE id='<PERFIL_FREE>';
     RESET role;
     SELECT rey_directo, subscription_tier FROM profiles WHERE id='<PERFIL_FREE>';  -- false, free (sin cambios)
     -- y no puede llamar a las funciones de admin:
     SELECT set_config('request.jwt.claims','{"sub":"<USER_FREE>","role":"authenticated"}',true);
     SET LOCAL role authenticated;
     SELECT public.admin_entregar_regalo_directo('<PERFIL_FREE>');  -- ERROR: Solo admin
   ROLLBACK;
   (en el paso F el UPDATE pasa por RLS: solo afecta a su propia fila; si la policy lo impide, 0 filas, también válido.)

   G) Cron programado: SELECT jobname, schedule FROM cron.job WHERE jobname='revertir-premium-regalado';
*/
