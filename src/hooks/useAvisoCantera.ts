import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Lo que suben los DJs de la Cantera, visible en el Panel Admin (7 dic 2026). Usa los mismos
// avisos de la campana (trigger cantera_avisos): sin leer = sin ver.
const VISTO_EVENT = 'xpeak:cantera-vista';
export interface AvisoCantera { id: string; body: string; created_at: string }
type Consulta = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export function useAvisoCantera(isAdmin: boolean) {
  const [avisos, setAvisos] = useState<AvisoCantera[]>([]);

  useEffect(() => {
    if (!isAdmin) { setAvisos([]); return; }
    let vivo = true;
    const comprobar = async () => {
      // RLS: cada admin solo lee sus propios avisos.
      const { data } = await (supabase.from('notifications') as Consulta)
        .select('id, body, created_at').eq('type', 'admin_cantera_sesion').eq('is_read', false)
        .order('created_at', { ascending: false }).limit(20);
      if (vivo) setAvisos(data ?? []);
    };
    const apagar = () => setAvisos([]);
    void comprobar();
    const timer = setInterval(comprobar, 120_000);
    window.addEventListener(VISTO_EVENT, apagar);
    return () => { vivo = false; clearInterval(timer); window.removeEventListener(VISTO_EVENT, apagar); };
  }, [isAdmin]);

  const marcarVisto = useCallback(async () => {
    window.dispatchEvent(new Event(VISTO_EVENT));
    await (supabase.from('notifications') as Consulta).update({ is_read: true }).eq('type', 'admin_cantera_sesion').eq('is_read', false);
  }, []);

  return { avisos, marcarVisto };
}
