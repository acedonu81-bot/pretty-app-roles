// Validación de las valoraciones que llegan desde xpeak.es/valorar. Solo las estrellas son
// obligatorias (1 ene 2027): con comentario y 3 preguntas obligatorias no llegó ninguna.
// Tope de 600 caracteres, el mismo que admite la tabla reviews.
export const MAX_COMENTARIO = 600;
export type ValoracionValida = {
  rating: number; comment: string | null;
  llego_puntual: boolean | null; cumplio_acordado: boolean | null; volveria_contratar: boolean | null;
};
const siNo = (x: unknown): boolean | null => (typeof x === 'boolean' ? x : null);

export function validarValoracion(b: Record<string, unknown>): { ok: true; valor: ValoracionValida } | { ok: false; error: string } {
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: 'Elige una nota de 1 a 5.' };
  const comment = typeof b.comment === 'string' ? b.comment.trim() : '';
  if (comment.length > MAX_COMENTARIO) return { ok: false, error: `El comentario es demasiado largo (máximo ${MAX_COMENTARIO} caracteres).` };
  return { ok: true, valor: {
    rating, comment: comment || null,
    llego_puntual: siNo(b.llego_puntual), cumplio_acordado: siNo(b.cumplio_acordado), volveria_contratar: siNo(b.volveria_contratar),
  } };
}

/** Precio final que dice el cliente: opcional, en euros, entre 1 y 100.000. null si no lo pone. */
export function validarPrecio(x: unknown): { ok: true; valor: number | null } | { ok: false; error: string } {
  if (x === undefined || x === null || x === '') return { ok: true, valor: null };
  const n = typeof x === 'number' ? x : Number(String(x).replace(',', '.'));
  if (!Number.isFinite(n) || n < 1 || n > 100000) return { ok: false, error: 'Pon el precio en euros (entre 1 y 100.000) o déjalo en blanco.' };
  return { ok: true, valor: Math.round(n * 100) / 100 };
}
