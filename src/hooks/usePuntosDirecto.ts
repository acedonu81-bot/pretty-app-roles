import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Puntos de directos de la cuenta actual. Si la llamada falla o no devuelve
 * nada, devuelve 0 puntos (nunca lanza error).
 */
export function usePuntosDirecto() {
  const [estado, setEstado] = useState({ total: 0, pendiente: false, cargado: false });

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        // La función no está en los tipos generados.
        const { data, error } = await (supabase as any).rpc('mis_puntos_directo');
        const fila = !error && Array.isArray(data) ? data[0] : null;
        if (vivo) setEstado({ total: Number(fila?.total) || 0, pendiente: !!fila?.pendiente, cargado: true });
      } catch {
        if (vivo) setEstado({ total: 0, pendiente: false, cargado: true });
      }
    })();
    return () => { vivo = false; };
  }, []);

  return estado;
}
