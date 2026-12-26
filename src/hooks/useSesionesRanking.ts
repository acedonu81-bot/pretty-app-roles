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
        .eq('role', 'dj').eq('is_public', true).eq('validation_status', 'approved')
        .order('created_at');
      if (cancelado || !djs?.length) return;
      // Nadie se apunta el audio de otro: un archivo subido lleva el id de su dueño en la
      // ruta; un enlace externo repetido es del perfil más antiguo, como en el podio.
      const vistas = new Set<string>();
      const todas = djs.flatMap(d => (d.audio_session_urls ?? []).map(url => ({ url, d })))
        .filter(({ url, d }) => (!url.includes('/audio-sessions/') || url.includes(`/audio-sessions/${d.user_id}/`))
          && !vistas.has(url) && !!vistas.add(url));
      if (!todas.length) return;
      const urls = todas.map(t => t.url);
      const [fichas, ondas, escuchas] = await Promise.all([
        supabase.from('dj_set_fichas').select('user_id, set_url, titulo, portada_url').in('set_url', urls),
        supabase.from('set_ondas').select('set_url, duracion').in('set_url', urls),
        Promise.all([...new Set(todas.map(t => t.d.user_id))].map(async id =>
          ((await supabase.rpc('escuchas_sets_dj', { p_dj: id })).data ?? []).map(e => [`${id}|${e.set_url}`, e.escuchas] as const))),
      ]);
      if (cancelado) return;
      const ficha = new Map((fichas.data ?? []).map(f => [`${f.user_id}|${f.set_url}`, f]));
      const larga = new Set((ondas.data ?? []).filter(o => Number(o.duracion) >= SESION_MINIMA).map(o => o.set_url));
      const cuenta = new Map(escuchas.flat());
      setSesiones(todas
        .filter(({ url }) => SESIONES_MEDIDAS.has(url) || larga.has(url))
        .map(({ url, d }) => ({
          set_url: url, dj_user_id: d.user_id, nombre: d.display_name, foto: d.photo_url,
          titulo: ficha.get(`${d.user_id}|${url}`)?.titulo ?? null, portada: ficha.get(`${d.user_id}|${url}`)?.portada_url ?? null,
          escuchas: cuenta.get(`${d.user_id}|${url}`) ?? 0,
        }))
        .sort((a, b) => b.escuchas - a.escuchas || (a.nombre ?? '').localeCompare(b.nombre ?? '', 'es')));
    })();
    return () => { cancelado = true; };
  }, []);
  return sesiones;
};
