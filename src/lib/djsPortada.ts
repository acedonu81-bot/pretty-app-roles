import { compararDirectorio } from '@/lib/dailyRotation';
import { fijarDestacadosDj } from '@/lib/podio';
import { precioValido } from '@/lib/precioReal';

// Fila de DJs de la portada (23 dic 2026): mismo orden comercial y misma rotación diaria
// que el directorio. Los datos salen de /home-data.json (scripts/generate-home-data.mjs).
export interface DjPortada {
  user_id: string;
  display_name: string | null;
  role?: string | null;
  zone: string | null;
  photo_url: string | null;
  bio?: string | null;
  audio_embed_url?: string | null;
  audio_session_urls?: unknown;
  portfolio_urls?: unknown;
  is_verified?: boolean | null;
  score?: number | null;
  hourly_rate?: number | null;
  subscription_tier?: string | null;
}

export const CAMPOS_DJ_PORTADA = 'user_id,display_name,role,zone,photo_url,bio,audio_embed_url,audio_session_urls,portfolio_urls,is_verified,score,hourly_rate,subscription_tier';
export const MAX_DJS_PORTADA = 10;
const MIN_DJS = 4;

/** Los DJs de la fila, ya ordenados. Vacío si no hay bastantes para que parezca una fila. */
export function elegirDjsPortada(filas: DjPortada[], fecha = new Date()): DjPortada[] {
  const vistos = new Set<string>();
  const validos = filas
    .filter(p => p.photo_url && (p.display_name?.trim().length ?? 0) > 1)
    .filter(p => !vistos.has(p.user_id) && !!vistos.add(p.user_id))
    .sort((a, b) => compararDirectorio(a, b, fecha));
  if (validos.length < MIN_DJS) return [];
  return fijarDestacadosDj(validos, p => p.user_id, { alvanyPrimera: true }).slice(0, MAX_DJS_PORTADA);
}

export const precioDj = (p?: number | null) => (precioValido(p) ? `desde ${Math.round(p)} €/h` : 'A consultar');
