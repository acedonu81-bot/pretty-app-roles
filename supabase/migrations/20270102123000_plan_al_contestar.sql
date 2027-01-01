-- 1 ene 2027 (Daniel): el plan deja de pedirse al darse de alta. De 8 DJs que vieron los planes en
-- el registro, 4 llegaron a Stripe y ninguno terminó. La ficha se publica y el plan se pide al
-- contestar a un cliente: ese límite sigue igual (limite_ofertas_mes).
-- Pareja de PLAN_AL_ENTRAR en src/lib/altaDePago.ts: se cambian los dos a la vez.

-- El trigger ya no marca a nadie. Sí deja salir a las que estaban ocultas por no pagar.
CREATE OR REPLACE FUNCTION public.profiles_alta_de_pago()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  NEW.alta_de_pago := false;
  IF TG_OP = 'INSERT' THEN
    NEW.oculta_por_pago := false;
  ELSE
    -- Solo se publica la que ocultó el impago: la que ocultó la persona o el admin no se toca.
    IF OLD.oculta_por_pago THEN NEW.is_public := true; END IF;
    NEW.oculta_por_pago := false;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_alta_de_pago() FROM PUBLIC, anon, authenticated;

UPDATE public.profiles SET alta_de_pago = false WHERE alta_de_pago OR oculta_por_pago;

-- Sin altas marcadas, el repaso de cada noche no tiene nada que hacer.
SELECT cron.unschedule('xpeak-alta-de-pago') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'xpeak-alta-de-pago');
