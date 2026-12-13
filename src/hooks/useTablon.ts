import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Anuncio } from '@/lib/tablon';

export interface FiltrosTablon {
  tipo: string | null;
  ciudad: string | null;
  soloSigo: boolean;
}

/** Muro del tablón (tablon_muro). El servidor ya quita el autor de los trabajos bloqueados. */
export function useTablon({ tipo, ciudad, soloSigo }: FiltrosTablon) {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const recargar = useCallback(async () => {
    setCargando(true);
    const { data, error: e } = await (supabase.rpc as any)('tablon_muro', { p_tipo: tipo, p_ciudad: ciudad, p_solo_sigo: soloSigo });
    setError(!!e);
    setAnuncios(e ? [] : ((data ?? []) as Anuncio[]));
    setCargando(false);
  }, [tipo, ciudad, soloSigo]);

  useEffect(() => { void recargar(); }, [recargar]);

  /** Me gusta / Voy, con el cambio puesto al momento y deshecho si falla. */
  const alternar = useCallback(async (id: string, que: 'megusta' | 'voy') => {
    const cambiar = (l: Anuncio[]) => l.map(a => {
      if (a.id !== id) return a;
      return que === 'megusta'
        ? { ...a, yo_megusta: !a.yo_megusta, megusta: a.megusta + (a.yo_megusta ? -1 : 1) }
        : { ...a, yo_voy: !a.yo_voy, voy: a.voy + (a.yo_voy ? -1 : 1) };
    });
    setAnuncios(cambiar);
    const { error: e } = await (supabase.rpc as any)('tablon_alternar', { p_anuncio: id, p_que: que });
    if (e) setAnuncios(cambiar);
  }, []);

  /** Borrar (autor o admin). */
  const retirar = useCallback(async (id: string) => {
    const { error: e } = await (supabase.rpc as any)('tablon_retirar', { p_anuncio: id });
    if (e) { toast.error('No se pudo borrar. Inténtalo de nuevo.'); return false; }
    setAnuncios(l => l.filter(a => a.id !== id));
    return true;
  }, []);

  return { anuncios, cargando, error, alternar, retirar, recargar };
}
