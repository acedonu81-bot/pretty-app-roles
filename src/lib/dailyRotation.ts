import { planDe } from '@/lib/ventajasPlan';

// Máximo de completeness() (más abajo): hasMedia(4) + photo(2) + bio(1).
export const COMPLETENESS_MAX = 7;

// Rotación diaria determinista para el directorio (26 sep 2026): entre los
// perfiles que ya empatan en el nivel más alto de completeness (foto+media+
// bio, el "top" del sort de DirectoryView.tsx), el desempate final dejaba
// siempre el mismo orden — con los mismos datos, la query siempre trae las
// filas en el mismo orden de partida y el .sort() de JS es estable, así que
// el primero de la query ganaba el primer puesto todos los días. Con volumen
// bajo por rol (a veces 2-5 perfiles top), eso significa que casi siempre
// se ve al mismo arriba.
//
// hashDaily(id) da un número entre 0 y 1, estable durante todo el día de hoy
// (misma fecha → mismo hash para todos los visitantes) y distinto mañana
// (cambia la fecha, cambia el hash). No es aleatorio de verdad: es FNV-1a
// con una mezcla final (mejor avalancha que un hash simple tipo djb2, que
// con inputs casi idénticos como "id-2026-09-25" vs "id-2026-09-26" —
// difieren en 1 carácter de 17 — apenas cambiaba el resultado y el orden no
// rotaba de verdad; medido y corregido el mismo día al probarlo). Suficiente
// para mezclar el orden sin tabla ni cron nuevos — se recalcula solo porque
// la fecha cambia.
export function hashDaily(id: string, date = new Date()): number {
  const day = date.toISOString().slice(0, 10); // YYYY-MM-DD, hora de UTC
  // La fecha va primero: el hash difunde peor los cambios que quedan al
  // final de la cadena, y el id es lo que se mantiene fijo de un día a otro.
  const s = `${day}:${id}`;
  let hash = 0x811c9dc5; // FNV-1a offset basis (32-bit)
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193); // FNV prime
  }
  // Mezcla final (MurmurHash3 finalizer, abreviado) para que un cambio de un
  // solo carácter en la fecha se disperse por todos los bits del resultado.
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x2c1b3c6d);
  hash ^= hash >>> 12;
  hash = Math.imul(hash, 0x297a2d39);
  hash ^= hash >>> 15;
  // Normaliza a [0, 1) — >>> 0 pasa el int32 con signo a unsigned antes de dividir.
  return (hash >>> 0) / 4294967296;
}

interface PerfilOrden {
  subscription_tier?: string | null;
  user_id?: string | null;
  id?: string | null;
  photo_url?: string | null;
  bio?: string | null;
  audio_embed_url?: string | null;
  audio_session_urls?: unknown;
  portfolio_urls?: unknown;
  is_verified?: boolean | null;
  priority_badge_until?: string | null;
  score?: number | null;
  role?: string | null;
  roles?: string[] | null;
}

// 8 dic 2026 (decisión de Daniel): un DJ sin bio va debajo de los que la tienen,
// aunque sea Premium, verificado o tenga más score. Solo DJs.
export function djSinBio(p: Pick<PerfilOrden, 'role' | 'roles' | 'bio'>): boolean {
  return (p.role === 'dj' || !!p.roles?.includes('dj')) && !p.bio?.trim();
}

// Perfil completo sube: media (sesión/portfolio) > foto > bio (modelo GigSalad).
export function completeness(p: PerfilOrden): number {
  const hasMedia = !!(p.audio_embed_url?.trim())
    || (Array.isArray(p.audio_session_urls) && p.audio_session_urls.length > 0)
    || (Array.isArray(p.portfolio_urls) && p.portfolio_urls.length > 0);
  return (hasMedia ? 4 : 0) + (p.photo_url ? 2 : 0) + (p.bio?.trim() ? 1 : 0);
}

// Perfil Premium con foto: es el único que sube por plan (18 nov 2026, ventaja
// "Posición destacada" de Premium). Es la MISMA función que decide el aro dorado y
// la etiqueta "Destacado" de la tarjeta, para que lo que se ve y lo que se ordena
// no puedan diferir. Quien no trae subscription_tier (home, Top Weekend...) no
// sube: esas listas no son resultados del directorio y no llevan posición de pago.
export function esDestacado(p: Pick<PerfilOrden, 'subscription_tier' | 'photo_url'>): boolean {
  return planDe(p.subscription_tier) === 'business' && !!p.photo_url;
}

// Profesional de pago (tier 'starter' en la BD; 'free' son los fundadores sin pagar):
// va justo detrás de Premium y por delante de los que no pagan (Daniel, 18 dic 2026).
export function esDePago(p: Pick<PerfilOrden, 'subscription_tier' | 'photo_url'>): boolean {
  return p.subscription_tier === 'starter' && !!p.photo_url;
}

// Orden único del directorio (DirectoryView, /directorio y /descubrir).
//
// 12 oct 2026: "verificado" iba ANTES que completeness y la rotación, así que
// la rotación solo mezclaba a los verificados con perfil completo. En DJs eran
// 2 (de 16 completos): siempre salía uno de esos dos arriba, y una verificada
// sin bio ni sesiones quedaba fija en el 3.º por encima de 14 perfiles
// completos. Ahora el verificado solo desempata por debajo del máximo, y todos
// los perfiles completos entran en la rotación diaria.
//
// 9 dic 2026 (Daniel): en el directorio de DJs del panel ya no rota nada; los
// DJs van por escuchas. Quien pasa `escuchasDe` ordena por escuchas (más
// arriba quien más tiene) justo después de las posiciones de pago, y el
// desempate es fijo (perfil completo → verificado → score), sin hashDaily.
export function compararDirectorio(
  a: PerfilOrden,
  b: PerfilOrden,
  date = new Date(),
  escuchasDe?: (p: PerfilOrden) => number,
): number {
  // Sin foto siempre al final, sin excepción: en el directorio se ve como una
  // tarjeta vacía y el feed swipe no puede mostrarla. Recupera posición en
  // cuanto sube una.
  const foto = Number(!!b.photo_url) - Number(!!a.photo_url);
  if (foto) return foto;
  const bio = Number(djSinBio(a)) - Number(djSinBio(b));
  if (bio) return bio;
  // Premium con foto: por delante del resto (rotulado "Destacado" en la tarjeta).
  // Dentro del grupo siguen las reglas de abajo, así que también rotan cada día.
  const dest = Number(esDestacado(b)) - Number(esDestacado(a));
  if (dest) return dest;
  // Quien paga Profesional, detrás de Premium y por delante de quien no paga.
  const pago = Number(esDePago(b)) - Number(esDePago(a));
  if (pago) return pago;
  // Insignia de prioridad vigente (solo la trae DirectoryView).
  const prioridad = (p: PerfilOrden) => Number(!!p.priority_badge_until && new Date(p.priority_badge_until) > date);
  const prio = prioridad(b) - prioridad(a);
  if (prio) return prio;
  if (escuchasDe) {
    const esc = escuchasDe(b) - escuchasDe(a);
    if (esc) return esc;
  }
  const ca = completeness(a);
  const cb = completeness(b);
  if (cb !== ca) return cb - ca;
  if (ca === COMPLETENESS_MAX && !escuchasDe) {
    return hashDaily(a.user_id ?? a.id ?? '', date) - hashDaily(b.user_id ?? b.id ?? '', date);
  }
  return (Number(!!b.is_verified) - Number(!!a.is_verified)) || ((b.score ?? 0) - (a.score ?? 0));
}
