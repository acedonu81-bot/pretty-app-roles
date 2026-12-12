import { useCallback, useEffect, useState } from 'react';
import { cobroSinVer, premioPendiente } from '@/lib/avisosAdmin';
import { supabase } from '@/integrations/supabase/client';

// Billetes de euro para los admin (7 dic 2026): se encienden cuando Stripe tiene un cobro
// que este admin no ha visto y se apagan al abrir Panel Admin > Cobros. "Visto" va en los
// metadatos de su cuenta, así vale en el móvil y en el ordenador y cada admin lleva el suyo.
const VISTO_EVENT = 'xpeak:cobros-vistos';
type Datos = { movimientos?: Parameters<typeof premioPendiente>[0]; suscripciones?: Parameters<typeof premioPendiente>[1] };

// Varios sitios usan el aviso a la vez: una sola lectura a Stripe cada 30 s.
let cache: { t: number; p: Promise<Datos> } | null = null;
const leerCobros = () => {
  if (!cache || Date.now() - cache.t > 30_000) {
    cache = {
      t: Date.now(),
      p: supabase.functions.invoke('admin-cobros', { method: 'GET' })
        .then(({ data }) => ((data as Datos | null) ?? {})),
    };
  }
  return cache.p;
};

// Mira ya, cada minuto mientras la pestaña esté a la vista y al volver a ella. Antes era
// cada 5 minutos y el último cobro tardaba en encenderse (12 dic 2026).
function vigilar(comprobar: () => void) {
  const alVolver = () => { if (document.visibilityState === 'visible') comprobar(); };
  comprobar();
  const timer = setInterval(alVolver, 60_000);
  document.addEventListener('visibilitychange', alVolver);
  return () => { clearInterval(timer); document.removeEventListener('visibilitychange', alVolver); };
}

export function useAvisoCobros(isAdmin: boolean) {
  const [hayCobro, setHayCobro] = useState(false);

  useEffect(() => {
    if (!isAdmin) { setHayCobro(false); return; }
    let vivo = true;
    const comprobar = async () => {
      try {
        const [{ movimientos = [] }, { data }] = await Promise.all([leerCobros(), supabase.auth.getUser()]);
        if (vivo) setHayCobro(cobroSinVer(movimientos, (data.user?.user_metadata?.cobros_visto_at as string) ?? null));
      } catch { /* sin datos no hay aviso */ }
    };
    const apagar = () => setHayCobro(false);
    const dejarDeVigilar = vigilar(() => void comprobar());
    window.addEventListener(VISTO_EVENT, apagar);
    return () => { vivo = false; dejarDeVigilar(); window.removeEventListener(VISTO_EVENT, apagar); };
  }, [isAdmin]);

  const marcarVisto = useCallback(async () => {
    window.dispatchEvent(new Event(VISTO_EVENT));
    await supabase.auth.updateUser({ data: { cobros_visto_at: new Date().toISOString() } });
  }, []);

  return { hayCobro, marcarVisto };
}

// La tragaperras (11 dic 2026): sale una vez por cada cobro nuevo, encima de lo que
// el admin esté haciendo. Se da por celebrada al tirar de la palanca o cerrarla.
export function useJackpotCobro(isAdmin: boolean) {
  useEffect(() => {
    if (!isAdmin) return;
    let vivo = true;
    let abierta = false;
    let celebradoAqui: string | null = null;
    let cerrar: (() => void) | undefined;
    const comprobar = async () => {
      if (abierta) return;
      try {
        const [{ movimientos = [], suscripciones = [] }, { data }] = await Promise.all([leerCobros(), supabase.auth.getUser()]);
        const meta = data.user?.user_metadata ?? {};
        const premio = premioPendiente(movimientos, suscripciones,
          [(meta.cobros_visto_at as string) ?? null, (meta.jackpot_visto_at as string) ?? null, celebradoAqui]);
        if (!premio) return;
        const { abrirJackpot } = await import('@/lib/jackpot/jackpot');
        if (!vivo || abierta) return;
        abierta = true;
        cerrar = abrirJackpot(premio, {
          alTirar: () => {
            celebradoAqui = premio.hasta;
            abierta = false;
            void supabase.auth.updateUser({ data: { jackpot_visto_at: premio.hasta } });
          },
          destino: () => [...document.querySelectorAll('[data-billetes]')].find(e => e.getBoundingClientRect().width > 0) ?? null,
        });
      } catch { /* sin datos no hay fiesta */ }
    };
    const dejarDeVigilar = vigilar(() => void comprobar());
    return () => { vivo = false; dejarDeVigilar(); cerrar?.(); };
  }, [isAdmin]);
}
