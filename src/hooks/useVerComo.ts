import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

// "Ver como" del admin (2 dic 2026): nivel de plan que el admin simula para revisar
// pantallas. null = su vista normal (Premium). Lo guarda y lo aplica el servidor
// (admin_ver_como_get/set); un usuario que no es admin recibe siempre null.
export type NivelSimulado = 'base' | 'profesional' | null;

type RpcRes = { data: unknown; error: { message: string } | null };
const rpc = (fn: string, args?: Record<string, unknown>) =>
  (supabase.rpc as unknown as (f: string, a?: Record<string, unknown>) => Promise<RpcRes>)(fn, args);

const aNivel = (d: unknown): NivelSimulado => (d === 'base' || d === 'profesional' ? d : null);

export function useVerComo(activo = true) {
  const [nivel, setNivel] = useState<NivelSimulado>(null);
  const [cargando, setCargando] = useState(activo);

  useEffect(() => {
    if (!activo) { setCargando(false); return; }
    let vivo = true;
    (async () => {
      try {
        const { data } = await rpc('admin_ver_como_get');
        if (vivo) setNivel(aNivel(data));
      } catch { /* sin dato: vista normal */ }
      if (vivo) setCargando(false);
    })();
    return () => { vivo = false; };
  }, [activo]);

  /** Devuelve false si el servidor lo rechaza (p. ej. no eres admin). 'premium' o null = vista normal. */
  const cambiar = useCallback(async (n: NivelSimulado | 'premium'): Promise<boolean> => {
    try {
      const { data, error } = await rpc('admin_ver_como_set', { p_nivel: n === 'premium' ? null : n });
      if (error) return false;
      setNivel(aNivel(data));
      return true;
    } catch { return false; }
  }, []);

  return { nivel, cargando, cambiar };
}
