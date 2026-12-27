-- Suplentes también sin confirmar el correo (25 dic 2026): esas solicitudes van
-- como mucho a 3 a la vez, y el relevo necesita saberlo para no subir a 5.
ALTER TABLE public.reparto_cola ADD COLUMN IF NOT EXISTS tope smallint NOT NULL DEFAULT 5;
