-- 22 dic 2026 (Daniel): DJs y discos móviles de Madrid y Barcelona pagan sí o sí.
-- alta_de_pago: entró cuando ya era obligatorio pagar (no se borra al cancelar).
-- oculta_por_pago: ahora mismo la ficha está oculta porque no tiene plan.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS alta_de_pago boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS oculta_por_pago boolean NOT NULL DEFAULT false;
