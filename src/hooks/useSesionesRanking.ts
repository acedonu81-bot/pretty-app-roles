import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SESIONES_MEDIDAS, SESION_MINIMA } from '@/lib/sesionesLargas';

export interface SesionRanking {
  set_url: string;
  dj_user_id: string;
  nombre: string | null;
  foto: string | null;
  titulo: string | null;
  portada: string | null;
  escuchas: number;
}

/** Todas las sesiones (sin canciones ni vídeos), de más a menos escuchada. */
export const useSesionesRanking = () => {
  const [sesiones, setSesiones] = useState<SesionRanking[]>([]);
  useEffect(() => {
    let cancelado = false;
    (async () => {
      const { data: djs } = await supabase.from('profiles')
        .select('user_id, display_name, photo_url, audio_session_urls')
        .eq('role', 'dj').eq('is_public', true).eq('validation_status', 'approved');
      if (cancelado || !djs?.length) return;
      const todas = djs.flatMap(d => (d.audio_session_urls ?? []).map(url => ({ url, d })));
      if (!todas.length) return;
      const urls = todas.map(t => t.url);
      const [fichas, ondas, escuchas] = await Promise.all([
        supabase.from('dj_set_fichas').select('set_url, titulo, portada_url').in('set_url', urls),
        supabase.from('set_ondas').select('set_url, duracion').in('set_url', urls),
        Promise.all([...new Set(todas.map(t => t.d.user_id))].map(id => supabase.rpc('escuchas_sets_dj', { p_dj: id }))),
      ]);
      if (cancelado) return;
      const ficha = new Map((fichas.data ?? []).map(f => [f.set_url, f]));
      const larga = new Set((ondas.data ?? []).filter(o => Number(o.duracion) >= SESION_MINIMA).map(o => o.set_url));
      const cuenta = new Map(escuchas.flatMap(r => r.data ?? []).map(e => [e.set_url, e.escuchas]));
      const vistas = new Set<string>();
      setSesiones(todas
        .filter(({ url }) => (SESIONES_MEDIDAS.has(url) || larga.has(url)) && !vistas.has(url) && !!vistas.add(url))
        .map(({ url, d }) => ({
          set_url: url, dj_user_id: d.user_id, nombre: d.display_name, foto: d.photo_url,
          titulo: ficha.get(url)?.titulo ?? null, portada: ficha.get(url)?.portada_url ?? null,
          escuchas: cuenta.get(url) ?? 0,
        }))
        .sort((a, b) => b.escuchas - a.escuchas || (a.nombre ?? '').localeCompare(b.nombre ?? '', 'es')));
    })();
    return () => { cancelado = true; };
  }, []);
  return sesiones;
};
