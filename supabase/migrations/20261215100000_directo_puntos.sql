-- 15 dic 2026: puntos por directo. Un directo que dura 59 min o más suma 100 puntos
-- (máximo un directo que puntúa por semana natural de Madrid y POR USUARIO, no por perfil:
-- un usuario con varios perfiles no multiplica puntos; profile_id es solo informativo). A los 1000: regalo.
-- La hora de inicio que cuenta la fija el servidor (live_started_server); el cliente no
-- puede escribirla (sin GRANT UPDATE por columna) y además un trigger la protege.
-- Los puntos se guardan como apuntes en directo_puntos; la suma sale de ahí, y el admin
-- puede anular un apunte si el directo era falso.

CREATE TABLE IF NOT EXISTS public.directo_puntos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  user_id uuid NOT NULL,
  semana date NOT NULL,
  puntos int NOT NULL DEFAULT 100,
  inicio timestamptz,
  fin timestamptz,
  anulado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, semana)
);
CREATE INDEX IF NOT EXISTS directo_puntos_user_idx ON public.directo_puntos (user_id);

ALTER TABLE public.directo_puntos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.directo_puntos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.directo_puntos TO authenticated;
-- El dueño solo lee lo suyo; el admin lo ve todo. Nadie escribe desde el cliente.
DROP POLICY IF EXISTS "directo_puntos: dueño o admin lee" ON public.directo_puntos;
CREATE POLICY "directo_puntos: dueño o admin lee" ON public.directo_puntos
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'));

-- Hora de inicio fijada por el servidor. La protección REAL es el trigger BEFORE de abajo
-- (ignora cualquier valor del cliente). Los REVOKE son solo defensa en profundidad: no hacen
-- nada si authenticated tiene un GRANT a nivel de tabla sobre profiles (ver comprobación A).
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS live_started_server timestamptz;
REVOKE UPDATE (live_started_server) ON public.profiles FROM anon, authenticated;
REVOKE INSERT (live_started_server) ON public.profiles FROM anon, authenticated;
-- Defensivo e idempotente: profiles ya tiene SELECT a nivel de tabla para anon y authenticated
-- (comprobado en producción), así que esto no cambia nada, pero deja la lectura explícita.
GRANT SELECT (live_started_server) ON public.profiles TO authenticated;

-- BEFORE: solo al pasar is_live de false a true se pone now(). En cualquier otro caso se
-- conserva el valor anterior (así un valor enviado por el cliente se ignora siempre).
CREATE OR REPLACE FUNCTION public.profiles_directo_inicio_servidor()
RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.live_started_server := CASE WHEN NEW.is_live IS TRUE THEN now() END;
  ELSIF NEW.is_live IS TRUE AND OLD.is_live IS NOT TRUE THEN
    NEW.live_started_server := now();
  ELSE
    NEW.live_started_server := OLD.live_started_server;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS profiles_directo_inicio_servidor ON public.profiles;
CREATE TRIGGER profiles_directo_inicio_servidor
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_directo_inicio_servidor();

-- AFTER: al pasar is_live de true a false, si duró 59 min o más, apunta 100 puntos.
-- xpeak.sin_puntos = '1' (lo pone admin_apagar_directo) lo desactiva. Un fallo aquí nunca
-- impide apagar el directo.
CREATE OR REPLACE FUNCTION public.profiles_directo_puntuar()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF coalesce(current_setting('xpeak.sin_puntos', true), '') = '1' THEN
    RETURN NULL;
  END IF;
  IF OLD.live_started_server IS NOT NULL
     AND now() - OLD.live_started_server >= interval '59 minutes' THEN
    INSERT INTO public.directo_puntos (profile_id, user_id, semana, puntos, inicio, fin)
    VALUES (OLD.id, OLD.user_id,
            date_trunc('week', now() AT TIME ZONE 'Europe/Madrid')::date,
            100, OLD.live_started_server, now())
    ON CONFLICT (user_id, semana) DO NOTHING;
  END IF;
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'directo_puntos: %', SQLERRM;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_directo_puntuar() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS zz_profiles_directo_puntuar ON public.profiles;
CREATE TRIGGER zz_profiles_directo_puntuar
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  WHEN (OLD.is_live IS TRUE AND NEW.is_live IS NOT TRUE)
  EXECUTE FUNCTION public.profiles_directo_puntuar();

-- Los directos caducados los cierra el cron existente apagar-directos-cumplidos (cada 5 min):
-- al poner is_live=false se dispara este mismo trigger, así que no hace falta otro job.

-- Puntos del profesional que pregunta.
CREATE OR REPLACE FUNCTION public.mis_puntos_directo()
RETURNS TABLE(total int, meta int, pendiente boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT s.t, 1000, s.t >= 1000
  FROM (SELECT coalesce(sum(d.puntos), 0)::int AS t
        FROM public.directo_puntos d
        WHERE d.user_id = auth.uid() AND NOT d.anulado) s;
$$;
REVOKE ALL ON FUNCTION public.mis_puntos_directo() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mis_puntos_directo() TO authenticated;

-- Admin: apaga un directo sin dar puntos.
CREATE OR REPLACE FUNCTION public.admin_apagar_directo(p_profile uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;
  PERFORM set_config('xpeak.sin_puntos', '1', true);
  UPDATE public.profiles SET is_live = false WHERE id = p_profile;
  PERFORM set_config('xpeak.sin_puntos', '', true);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_apagar_directo(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_apagar_directo(uuid) TO authenticated;

-- Admin: anula un apunte (la suma deja de contarlo).
CREATE OR REPLACE FUNCTION public.admin_anular_puntos(p_apunte uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;
  UPDATE public.directo_puntos SET anulado = true WHERE id = p_apunte;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_anular_puntos(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_anular_puntos(uuid) TO authenticated;

/* COMPROBACIONES (no se han ejecutado). Lanzar con execute_sql.
   Sustituir <PERFIL> por un perfil existente que NO esté en directo. Todo en ROLLBACK.
   SETUP: now() es constante dentro de una transacción y el trigger BEFORE pisa
   live_started_server con OLD, así que la hora se simula con session_replication_role=replica
   (desactiva triggers de usuario) SOLO al fijar la hora; el cierre se hace con triggers activos.

   A) Antes de fiarse de los REVOKE (sin BEGIN):
   SELECT grantee, privilege_type FROM information_schema.column_privileges
    WHERE table_name='profiles' AND column_name='live_started_server' AND grantee IN ('anon','authenticated');
   SELECT grantee, privilege_type FROM information_schema.role_table_grants
    WHERE table_name='profiles' AND table_schema='public' AND grantee IN ('anon','authenticated');
   -- Si aparece UPDATE a nivel de tabla, el REVOKE de columna no protege; solo protege el trigger.

   B) Control positivo: directo de 65 min SÍ puntúa (y 2º esa semana no).
   BEGIN;
     UPDATE profiles SET is_live = true, stream_url='https://twitch.tv/x' WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = replica;
     UPDATE profiles SET live_started_server = now() - interval '65 minutes' WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = origin;
     UPDATE profiles SET is_live = false WHERE id='<PERFIL>';
     SELECT count(*), sum(puntos) FROM directo_puntos WHERE profile_id='<PERFIL>';  -- 1, 100
     -- segundo directo misma semana, también de 65 min:
     UPDATE profiles SET is_live = true WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = replica;
     UPDATE profiles SET live_started_server = now() - interval '65 minutes' WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = origin;
     UPDATE profiles SET is_live = false WHERE id='<PERFIL>';
     SELECT count(*) FROM directo_puntos WHERE profile_id='<PERFIL>';  -- sigue 1
   ROLLBACK;

   C) Directo de 30 min no suma.
   BEGIN;
     UPDATE profiles SET is_live = true, stream_url='https://twitch.tv/x' WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = replica;
     UPDATE profiles SET live_started_server = now() - interval '30 minutes' WHERE id='<PERFIL>';
     SET LOCAL session_replication_role = origin;
     UPDATE profiles SET is_live = false WHERE id='<PERFIL>';
     SELECT count(*) FROM directo_puntos WHERE profile_id='<PERFIL>';  -- 0
   ROLLBACK;

   G) Dos perfiles del mismo user_id, ambos con directo de 65 min la misma semana: 1 fila, 100 puntos.
      Elegir <PERFIL> y <PERFIL2> con el mismo user_id; repetir el bloque B para cada uno.
      SELECT count(*), sum(puntos) FROM directo_puntos WHERE user_id='<USER>';  -- 1, 100

   D) live_started_at falseado 3 h atrás, cerrado de inmediato (sin simular tiempo real): no suma.
      Comprueba que el trigger pisa live_started_server con now(); el control positivo es B.
   BEGIN;
     UPDATE profiles SET is_live = true, stream_url='https://twitch.tv/x',
            live_started_at = now() - interval '3 hours',
            live_started_server = now() - interval '3 hours' WHERE id='<PERFIL>';
     -- el trigger pisa live_started_server con now(): comprobarlo
     SELECT live_started_server >= now() - interval '1 second' FROM profiles WHERE id='<PERFIL>'; -- true
     UPDATE profiles SET is_live = false WHERE id='<PERFIL>';
     SELECT count(*) FROM directo_puntos WHERE profile_id='<PERFIL>';  -- 0
   ROLLBACK;

   E) Caducidad: el cron existente hace is_live=false donde live_ends_at < now(); eso dispara
      el trigger igual que el cierre manual (probar con B poniendo live_ends_at en el pasado).
   F) admin_apagar_directo no puntúa: repetir B pero cerrando con
      select admin_apagar_directo('<PERFIL>') con un JWT admin -> 0 apuntes.
      Admin: SELECT set_config('request.jwt.claims','{"sub":"<ADMIN_UID>","role":"authenticated"}',true);
      SET LOCAL role authenticated;  (dentro del BEGIN, antes de llamar a la función).
*/
