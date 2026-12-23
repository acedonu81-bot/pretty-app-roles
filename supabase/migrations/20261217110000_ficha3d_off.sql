-- Ficha 3D (17 dic 2026): el DJ puede desactivarla sin perder su recorte (interruptor en Mi perfil).
-- Vale tanto para el recorte automático como para los hechos a mano por XPEAK.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ficha3d_off boolean NOT NULL DEFAULT false;
