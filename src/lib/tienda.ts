// Carátula, precio y enlace directo de un tema, con la búsqueda pública de
// Apple (sin clave, unas 20 consultas por minuto y por persona).
import type { TemaTracklist } from '@/lib/setFicha';

export interface CancionTienda { caratula: string; precio: string | null; url: string }

interface Resultado { artistName?: string; trackName?: string; trackPrice?: number; artworkUrl100?: string; trackViewUrl?: string }

const limpiar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[([](original|extended|radio)( mix| edit)?[)\]]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

/** Solo vale la que es el mismo tema del mismo artista: mejor sin carátula que vender otra canción. */
export const elegirCancion = (resultados: Resultado[], tema: TemaTracklist): CancionTienda | null => {
  const titulo = limpiar(tema.tema);
  const artista = limpiar(tema.artista);
  const r = resultados.find(x => {
    const a = limpiar(x.artistName ?? '');
    return !!a && limpiar(x.trackName ?? '') === titulo && (a.includes(artista) || artista.includes(a));
  });
  if (!r?.artworkUrl100 || !r.trackViewUrl?.startsWith('https://')) return null;
  return {
    caratula: r.artworkUrl100.replace('100x100', '600x600'),
    precio: r.trackPrice && r.trackPrice > 0 ? `${r.trackPrice.toFixed(2).replace('.', ',')} €` : null,
    url: r.trackViewUrl,
  };
};

const cache = new Map<string, Promise<CancionTienda | null>>();

export const buscarCancion = (tema: TemaTracklist): Promise<CancionTienda | null> => {
  const q = encodeURIComponent(`${tema.artista} ${tema.tema}`);
  let pendiente = cache.get(q);
  if (!pendiente) {
    pendiente = fetch(`https://itunes.apple.com/search?term=${q}&country=es&entity=song&limit=10`)
      .then(res => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(d => elegirCancion(d.results ?? [], tema))
      // Un fallo de red o el límite de Apple no se guarda: se reintenta la próxima vez.
      .catch(() => { cache.delete(q); return null; });
    cache.set(q, pendiente);
  }
  return pendiente;
};
