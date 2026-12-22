-- Auditoría de seguridad 22 dic 2026: profiles.birthday era legible SIN login por la
-- API REST (21 perfiles). Mismo patrón que el teléfono (20261110120000): la fecha pasa a
-- profile_private_data, que solo lee su dueño, y profiles.birthday se queda a NULL.
-- Un trigger recoge lo que escriba una versión vieja de la app en caché.
SET LOCAL lock_timeout = '3s';

-- 1. Columna privada
ALTER TABLE public.profile_private_data ADD COLUMN IF NOT EXISTS birthday date;

-- 2. Copiar las fechas actuales (si hay varios perfiles gana el principal)
INSERT INTO public.profile_private_data (user_id, birthday)
SELECT DISTINCT ON (p.user_id) p.user_id, p.birthday::date
FROM public.profiles p
JOIN auth.users u ON u.id = p.user_id
WHERE coalesce(btrim(p.birthday), '') <> ''
ORDER BY p.user_id, p.is_primary DESC NULLS LAST, p.updated_at DESC NULLS LAST
ON CONFLICT (user_id) DO UPDATE SET birthday = EXCLUDED.birthday;

-- 3. Trigger: lo que se escriba en profiles.birthday va a la tabla privada
CREATE OR REPLACE FUNCTION public.profiles_birthday_a_privado() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.birthday IS NOT NULL THEN
    INSERT INTO public.profile_private_data (user_id, birthday)
    VALUES (NEW.user_id, nullif(btrim(NEW.birthday), '')::date)
    ON CONFLICT (user_id) DO UPDATE SET birthday = EXCLUDED.birthday;
    NEW.birthday := NULL;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.profiles_birthday_a_privado() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS profiles_birthday_a_privado ON public.profiles;
CREATE TRIGGER profiles_birthday_a_privado
  BEFORE INSERT OR UPDATE OF birthday ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_birthday_a_privado();

-- 4. Vaciar la columna pública (el trigger no actúa: se escribe NULL)
UPDATE public.profiles SET birthday = NULL WHERE birthday IS NOT NULL;

-- 5. my_profile() (descarga de datos RGPD): el dueño sigue viendo su fecha
CREATE OR REPLACE FUNCTION public.my_profile() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT to_jsonb(p) || jsonb_build_object('email', pd.email, 'phone', pd.phone, 'birthday', pd.birthday)
  FROM public.profiles p
  LEFT JOIN public.profile_private_data pd ON pd.user_id = p.user_id
  WHERE p.user_id = auth.uid();
$$;
