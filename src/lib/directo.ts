import { asegurarPuesto } from './podio';
import { parseStreamUrl } from './streaming';
import type { DirectoActivo } from '@/hooks/useDirectoAhora';
// Directos de XPEAK (20 nov 2026): cualquier profesional puede emitir por
// Twitch (o YouTube) y XPEAK incrusta el reproductor. Hearthis (21 nov) no se puede
// incrustar (X-Frame-Options), así que su ficha muestra un botón que abre el directo allí. No hay API de Twitch:
// el profesional pulsa "Empezar directo" y la hora de inicio queda en
// profiles.live_started_at. Al empezar elige cuánto dura (8 dic) y a esa hora
// (profiles.live_ends_at) se apaga solo. El servidor no deja pasar de 4 h.
export const DIRECTO_HORAS = [1, 2, 3, 4] as const;
export const DIRECTO_HORAS_DEFECTO = 2;

export interface DirectoPerfil {
  is_live?: boolean | null;
  stream_url?: string | null;
  live_ends_at?: string | null;
}

/** Suma horas a un momento (ISO o milisegundos), topado a 4 h desde ahora como en el servidor. */
export const finDirecto = (horas: number, desde: string | number = Date.now(), ahora: number = Date.now()): string => {
  const base = typeof desde === 'number' ? desde : Date.parse(desde);
  return new Date(Math.min(base + horas * 3_600_000, ahora + Math.max(...DIRECTO_HORAS) * 3_600_000)).toISOString();
};

export const horaDirecto = (iso: string): string =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

/** Un directo cuenta solo si está marcado, tiene enlace y no ha llegado su hora de fin. */
export const directoVigente = (p: DirectoPerfil, ahora: number = Date.now()): boolean => {
  if (!p.is_live || !p.stream_url || !p.live_ends_at) return false;
  return Date.parse(p.live_ends_at) > ahora;
};

/** El empresario contrata, no emite. El resto de roles puede hacer directos. */
const ROLES_SIN_DIRECTO = new Set(['empresario', 'particular']);
export const puedeHacerDirecto = (role?: string | null): boolean =>
  !!role && !ROLES_SIN_DIRECTO.has(role);

const TWITCH_RESERVADOS = new Set(['videos', 'directory', 'settings', 'popout', 'moderator', 'downloads', 'p', 'search', 'subscriptions', 'inventory', 'wallet', 'drops', 'friends', 'jobs', 'turbo', 'store']);

// Páginas de hearthis.at que NO son un canal (el panel de emisión es hearthis.at/live/).
const HEARTHIS_RESERVADOS = new Set(['live', 'explore', 'popular', 'featured', 'news', 'maps', 'groups', 'upload', 'settings', 'search', 'login', 'register', 'premium']);

/** Enlaces de Twitch, YouTube o hearthis.at. Twitch y YouTube se incrustan; hearthis se abre en su web. */
export const enlaceDirectoValido = (url: string): boolean => {
  try {
    const u = new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`);
    const h = u.hostname.replace(/^www\./, '').toLowerCase();
    if (h === 'twitch.tv' || h === 'm.twitch.tv') {
      // Solo el canal: un vídeo grabado, un clip o una página de Twitch no son un directo.
      const seg = u.pathname.split('/').filter(Boolean);
      return seg.length === 1 && /^\w+$/.test(seg[0]) && !TWITCH_RESERVADOS.has(seg[0].toLowerCase());
    }
    if (h === 'hearthis.at') {
      const seg = u.pathname.split('/').filter(Boolean);
      return seg.length > 0 && !HEARTHIS_RESERVADOS.has(seg[0].toLowerCase());
    }
    if (h === 'youtu.be') return u.pathname.split('/').filter(Boolean).length > 0;
    if (h === 'youtube.com' || h.endsWith('.youtube.com')) {
      // En YouTube cada directo tiene su propio enlace de vídeo; el enlace del canal (@nombre)
      // no se puede incrustar, así que no se acepta.
      const seg = u.pathname.split('/').filter(Boolean);
      return !!u.searchParams.get('v') || (['live', 'shorts', 'embed'].includes(seg[0]) && !!seg[1] && seg[1] !== 'live_stream');
    }
    return false;
  } catch {
    return false;
  }
};

/** Quien copia el enlace de su panel o de la ventana aparte quiere decir su canal o su vídeo. */
export const normalizarEnlaceDirecto = (url: string): string => {
  const t = url.trim();
  const canal = t.match(/^(?:https?:\/\/)?dashboard\.twitch\.tv\/u\/(\w+)(?:[/?#]|$)/i)?.[1]
    ?? t.match(/^(?:https?:\/\/)?(?:www\.)?twitch\.tv\/(?:popout|moderator)\/(\w+)(?:[/?#]|$)/i)?.[1]
    ?? t.match(/^(?:https?:\/\/)?player\.twitch\.tv\/\?(?:[^#]*&)?channel=(\w+)/i)?.[1];
  if (canal) return `https://www.twitch.tv/${canal}`;
  const video = t.match(/^(?:https?:\/\/)?studio\.youtube\.com\/video\/([\w-]{11})(?:[/?#]|$)/i)?.[1];
  return video ? `https://www.youtube.com/watch?v=${video}` : url;
};

/** Quien está en directo sube al 4.º puesto (tras el podio); varios ocupan 4.º, 5.º...
 *  Solo sube: quien ya está por encima se queda. Sin nadie en directo devuelve la misma lista. */
export function subirEnDirecto<T>(lista: T[], idDe: (x: T) => string | null | undefined, idsEnDirecto: Set<string>): T[] {
  if (idsEnDirecto.size === 0) return lista;
  const vivos = lista.map(idDe).filter((id): id is string => !!id && idsEnDirecto.has(id));
  let r = lista;
  let k = 0;
  for (const id of vivos) {
    if (r.findIndex(x => idDe(x) === id) < 3) continue; // ya está entre los 3 primeros
    r = asegurarPuesto(r, idDe, id, 4 + k);
    k++;
  }
  return r;
}

/** Directo con vídeo incrustable (Twitch o YouTube). Hearthis queda fuera: no se puede incrustar. */
const esDirectoDeVideo = (d: DirectoActivo): boolean => {
  const url = normalizarEnlaceDirecto(d.stream_url);
  if (!enlaceDirectoValido(url)) return false;
  const tipo = parseStreamUrl(url)?.type;
  return tipo === 'Twitch' || tipo === 'YouTube';
};

/** Directo que manda en la cabecera de la portada: el de más espectadores (se asume que
 *  live_sessions.streamer_id es el user_id del perfil; hoy nada escribe live_sessions, así que los
 *  espectadores salen a 0 y decide el directo que empezó antes); a igualdad, el que empezó antes. */
export function elegirDirectoPortada(directos: DirectoActivo[], espectadores: Record<string, number>): DirectoActivo | null {
  let mejor: DirectoActivo | null = null;
  for (const d of directos) {
    if (!esDirectoDeVideo(d)) continue;
    if (!mejor) { mejor = d; continue; }
    const a = espectadores[d.user_id] ?? 0;
    const b = espectadores[mejor.user_id] ?? 0;
    if (a > b || (a === b && Date.parse(d.live_started_at) < Date.parse(mejor.live_started_at))) mejor = d;
  }
  return mejor;
}
