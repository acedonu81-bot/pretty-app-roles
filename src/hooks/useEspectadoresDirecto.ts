import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/** Cuenta filas por streamer_id. */
export const contarEspectadores = (filas: { streamer_id: string }[] | null | undefined): Record<string, number> => {
  const r: Record<string, number> = {};
  for (const f of filas ?? []) r[f.streamer_id] = (r[f.streamer_id] ?? 0) + 1;
  return r;
};

/** Espectadores ahora mismo por profesional (se asume que streamer_id es el user_id del perfil; hoy nada escribe live_sessions, así que normalmente sale 0): filas de live_sessions con last_ping en los últimos 2 min.
 *  Si la consulta falla devuelve un mapa vacío. */
export function useEspectadoresDirecto(ids: string[]): Record<string, number> {
  const [mapa, setMapa] = useState<Record<string, number>>({});
  const clave = ids.join(',');
  useEffect(() => {
    if (!clave) { setMapa({}); return; }
    let vivo = true;
    (async () => {
      try {
        const desde = new Date(Date.now() - 120_000).toISOString();
        const tabla = supabase.from('live_sessions');
        const { data, error } = await tabla.select('streamer_id').in('streamer_id', clave.split(',')).gt('last_ping', desde);
        if (vivo) setMapa(error ? {} : contarEspectadores(data));
      } catch {
        if (vivo) setMapa({});
      }
    })();
    return () => { vivo = false; };
  }, [clave]);
  return mapa;
}
