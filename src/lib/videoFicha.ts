// El vídeo que se ve desde la ficha de un grupo en el directorio (14 dic 2026):
// primero el principal (YouTube o Vimeo), si no, el primer archivo subido.

export interface VideoFicha { tipo: 'iframe' | 'archivo'; src: string; portada: string | null }

const ARCHIVO = /^https:\/\/\S+\.(mp4|webm|mov)(\?|$)/i;

export function videoDeFicha(principal: string | null | undefined, subidos: string[] | null | undefined): VideoFicha | null {
  const url = principal ?? '';
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);
  if (yt) return { tipo: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}?autoplay=1`, portada: `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg` };
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return { tipo: 'iframe', src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1`, portada: null };
  const archivos = [url, ...(subidos ?? [])].filter(u => ARCHIVO.test(u));
  // Chrome no siempre reproduce .mov: si hay mp4 o webm, va antes.
  const src = archivos.find(u => !/\.mov(\?|$)/i.test(u)) ?? archivos[0];
  return src ? { tipo: 'archivo', src, portada: null } : null;
}

/** Sube a quienes tienen vídeo sin cambiar el orden relativo. */
export function conVideoPrimero<T>(lista: T[], tiene: (x: T) => boolean): T[] {
  return [...lista.filter(tiene), ...lista.filter(x => !tiene(x))];
}
