import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Verde de "hay anuncios nuevos en la Comunidad" (13 dic 2026). Cada navegador
// guarda su última visita; sin visita guardada cuentan los de 14 días, así que
// al estrenarlo se ilumina para todos.
export const CLAVE_VISTO = 'xpeak_tablon_visto';
const EVENTO = 'xpeak:tablon-visto';

export function useTablonNuevos(userId: string | undefined) {
  const [nuevos, setNuevos] = useState(0);

  const comprobar = useCallback(async () => {
    if (!userId) return;
    const desde = localStorage.getItem(CLAVE_VISTO) ?? new Date(Date.now() - 14 * 86400000).toISOString();
    const { data, error } = await (supabase.rpc as any)('tablon_nuevos', { p_desde: desde });
    if (!error) setNuevos(typeof data === 'number' ? data : 0);
  }, [userId]);

  useEffect(() => {
    void comprobar();
    const t = window.setInterval(() => { if (!document.hidden) void comprobar(); }, 5 * 60_000);
    const alVer = () => setNuevos(0);
    window.addEventListener(EVENTO, alVer);
    return () => { window.clearInterval(t); window.removeEventListener(EVENTO, alVer); };
  }, [comprobar]);

  const marcarVisto = useCallback(() => {
    localStorage.setItem(CLAVE_VISTO, new Date().toISOString());
    setNuevos(0);
    window.dispatchEvent(new Event(EVENTO));
  }, []);

  return { nuevos, marcarVisto };
}
