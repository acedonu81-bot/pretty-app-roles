import { toSlug } from '@/data/profiles';

type Fila = { display_name?: string | null; role?: string | null; photo_url?: string | null };

/** Ficha que corresponde a /p/:slug. Con varias del mismo nombre gana la que tiene foto y
 *  oficio, igual que en el HTML previo (scripts/ficha-abierta.mjs). */
export function elegirFichaPorSlug<T extends Fila>(filas: T[], slug: string): T | null {
  const iguales = filas.filter(p => toSlug(p.display_name ?? '') === slug);
  return iguales.find(p => p.role !== 'pending' && !!p.photo_url) ?? iguales[0] ?? null;
}
