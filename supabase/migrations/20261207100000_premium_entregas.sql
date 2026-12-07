-- 7 dic 2026 (Daniel): registro de lo que XPEAK entrega cada mes a los Premium a mano:
-- 3 publicaciones en las redes y 5 directos. Solo lo ve y lo escribe el admin.
CREATE TABLE IF NOT EXISTS public.premium_entregas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('publicacion', 'directo')),
  fecha date NOT NULL DEFAULT ((now() AT TIME ZONE 'Europe/Madrid')::date),
  nota text,
  enlace text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS premium_entregas_user_fecha_idx ON public.premium_entregas (user_id, fecha);
ALTER TABLE public.premium_entregas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admin gestiona entregas premium" ON public.premium_entregas;
CREATE POLICY "admin gestiona entregas premium" ON public.premium_entregas
  FOR ALL TO authenticated
  USING ((SELECT public.es_admin())) WITH CHECK ((SELECT public.es_admin()));
