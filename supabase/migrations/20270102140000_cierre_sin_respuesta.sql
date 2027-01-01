-- El cliente no contesta a los precios (Daniel, 1 ene 2027): segundo recordatorio a las 72 h y, a los 7 días,
-- la solicitud se cierra y se avisa a los profesionales para que no guarden la fecha.
-- Solo cuenta para solicitudes creadas después de encender el interruptor: a nadie de antes le llega nada.
ALTER TABLE public.flash_bookings
  ADD COLUMN IF NOT EXISTS recordatorio2_at timestamptz,
  ADD COLUMN IF NOT EXISTS cerrada_at timestamptz;
COMMENT ON COLUMN public.flash_bookings.recordatorio2_at IS 'Cuándo se le recordó por segunda vez al cliente que tiene precios sin contestar';
COMMENT ON COLUMN public.flash_bookings.cerrada_at IS 'Cerrada porque el cliente no contestó. El estado no cambia: si vuelve, aún puede elegir';
-- Solo lectura: el UPDATE de esta tabla va por columnas y estas dos no están.
GRANT SELECT (cerrada_at) ON public.flash_bookings TO authenticated;

INSERT INTO public.interruptores (clave, activo, cambiado_at) VALUES ('cierre_sin_respuesta', true, now())
ON CONFLICT (clave) DO NOTHING;

-- «Me apunto»: a una solicitud cerrada no se apunta nadie más, salvo que el cliente la haya vuelto a pedir.
DO $$
DECLARE v_def text; v_nueva text;
BEGIN
  IF to_regprocedure('public.movimiento_apunte(uuid,text,text)') IS NULL THEN RETURN; END IF;
  v_def := pg_get_functiondef('public.movimiento_apunte(uuid,text,text)'::regprocedure);
  IF position('cerrada_at' in v_def) > 0 THEN RETURN; END IF;
  v_nueva := replace(v_def,
    'IF public.solicitud_cancelada(b.created_by, b.event_date, b.event_location) THEN',
    'IF public.solicitud_cancelada(b.created_by, b.event_date, b.event_location)
     -- o sin respuesta del cliente (1 ene 2027).
     OR (SELECT COALESCE(bool_or(g.cerrada_at IS NOT NULL), false)
            AND NOT COALESCE(bool_or(g.cerrada_at IS NULL AND g.status IN (''pending'', ''disponible'')), false)
           FROM public.flash_bookings g
          WHERE g.source = ''particular'' AND g.created_by = b.created_by
            AND g.event_date IS NOT DISTINCT FROM b.event_date
            AND g.event_location IS NOT DISTINCT FROM b.event_location) THEN');
  IF v_nueva = v_def THEN RAISE EXCEPTION 'movimiento_apunte ha cambiado: revisar'; END IF;
  EXECUTE v_nueva;
END $$;
