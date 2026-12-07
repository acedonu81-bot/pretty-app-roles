import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { cobroSinVer } from '@/lib/avisosAdmin';

// Billetes de euro para los admin (7 dic 2026): se encienden cuando Stripe tiene un cobro
// que este admin no ha visto y se apagan al abrir Panel Admin > Cobros. "Visto" va en los
// metadatos de su cuenta, así vale en el móvil y en el ordenador y cada admin lleva el suyo.
const VISTO_EVENT = 'xpeak:cobros-vistos';
type Mov = { tipo: string; fecha: string };

// Varios sitios usan el aviso a la vez: una sola lectura a Stripe cada minuto.
let cache: { t: number; p: Promise<Mov[]> } | null = null;
const leerMovimientos = () => {
  if (!cache || Date.now() - cache.t > 60_000) {
    cache = {
      t: Date.now(),
      p: supabase.functions.invoke('admin-cobros', { method: 'GET' })
        .then(({ data }) => ((data as { movimientos?: Mov[] } | null)?.movimientos ?? [])),
    };
  }
  return cache.p;
};

export function useAvisoCobros(isAdmin: boolean) {
  const [hayCobro, setHayCobro] = useState(false);

  useEffect(() => {
    if (!isAdmin) { setHayCobro(false); return; }
    let vivo = true;
    const comprobar = async () => {
      try {
        const [movs, { data }] = await Promise.all([leerMovimientos(), supabase.auth.getUser()]);
        if (vivo) setHayCobro(cobroSinVer(movs, (data.user?.user_metadata?.cobros_visto_at as string) ?? null));
      } catch { /* sin datos no hay aviso */ }
    };
    const apagar = () => setHayCobro(false);
    void comprobar();
    const timer = setInterval(comprobar, 300_000);
    window.addEventListener(VISTO_EVENT, apagar);
    return () => { vivo = false; clearInterval(timer); window.removeEventListener(VISTO_EVENT, apagar); };
  }, [isAdmin]);

  const marcarVisto = useCallback(async () => {
    window.dispatchEvent(new Event(VISTO_EVENT));
    await supabase.auth.updateUser({ data: { cobros_visto_at: new Date().toISOString() } });
  }, []);

  return { hayCobro, marcarVisto };
}
