import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PerfilTablon { rol: string | null; foto: string | null }

const ES_IMAGEN = /\.(jpe?g|png|webp)(\?|$)/i;

/** Oficio y primera foto de trabajo de quienes firman publicaciones, para pintar su tarjeta. */
export function usePerfilesTablon(ids: string[]) {
  const [perfiles, setPerfiles] = useState<Record<string, PerfilTablon>>({});
  const clave = [...new Set(ids)].sort().join(',');
  useEffect(() => {
    if (!clave) return;
    let vivo = true;
    supabase.from('profiles').select('user_id, role, portfolio_urls, is_primary').in('user_id', clave.split(','))
      .then(({ data }) => {
        if (!vivo || !data) return;
        const filas = [...(data as any[])].sort((a, b) => Number(!!a.is_primary) - Number(!!b.is_primary));
        setPerfiles(Object.fromEntries(filas.map(p => [p.user_id, {
          rol: p.role ?? null,
          foto: (p.portfolio_urls as string[] | null)?.find(u => ES_IMAGEN.test(u)) ?? null,
        }])));
      });
    return () => { vivo = false; };
  }, [clave]);
  return perfiles;
}
