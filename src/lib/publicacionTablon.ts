import { ROLE_ES } from '@/lib/constants';

/** Titular y resto de una publicación de perfil, que llega como un único texto. */
export function partirPublicacion(texto: string): { titular: string | null; resto: string } {
  const t = texto.trim();
  const corte = /^([^\n]{8,110}?[.!?:])(\s|$)/.exec(t) ?? /^([^\n]{8,90})\n+(?![a-záéíóúñ])/.exec(t);
  if (corte) return { titular: corte[1].replace(/:$/, '').trim(), resto: t.slice(corte[0].length).trim() };
  return t.length <= 90 ? { titular: t, resto: '' } : { titular: null, resto: t };
}

const COLORES: [string, string[]][] = [
  ['#7c3aed', ['dj', 'disco-movil', 'tecnico', 'alquiler']],
  ['#B45309', ['catering', 'food-truck']],
  ['#DB2777', ['grupo-musical', 'bailarin', 'animador', 'mago', 'humorista', 'monologo']],
  ['#2563EB', ['media', 'photo-booth', 'design', 'speaker']],
  ['#BE123C', ['makeup', 'peluqueria', 'vestuario']],
  ['#047857', ['staff', 'camarero', 'azafata', 'limpieza', 'event_manager', 'promotor']],
];

export const colorOficio = (rol?: string | null) => COLORES.find(([, r]) => !!rol && r.includes(rol))?.[0] ?? '#8B6A00';

export const nombreOficio = (rol?: string | null) => {
  if (!rol || rol === 'pending') return null;
  if (rol === 'dj') return 'DJ';
  return ROLE_ES[rol]?.split(' / ')[0] ?? null;
};
