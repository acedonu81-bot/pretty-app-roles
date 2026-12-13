import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/** Anuncios del tablón esperando aprobación (solo admin), refrescado cada minuto. */
export function useTablonPendientes(isAdmin: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!isAdmin) return;
    let vivo = true;
    const cargar = async () => {
      const { data, error } = await (supabase.rpc as any)('tablon_pendientes');
      if (vivo && !error) setN((data ?? []).length);
    };
    void cargar();
    const t = window.setInterval(() => { if (!document.hidden) void cargar(); }, 60_000);
    return () => { vivo = false; window.clearInterval(t); };
  }, [isAdmin]);
  return n;
}
