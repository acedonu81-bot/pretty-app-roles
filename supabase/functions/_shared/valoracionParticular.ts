// Validación de la valoración que llega desde xpeak.es/valorar (18 dic 2026). Las mismas
// reglas que el formulario de la ficha (canSubmitReview): nota 1-5, comentario de al menos
// 5 caracteres y las 3 preguntas contestadas. Tope de 1.000 caracteres.
export type ValoracionValida = {
  rating: number; comment: string;
  llego_puntual: boolean; cumplio_acordado: boolean; volveria_contratar: boolean;
};

export function validarValoracion(b: Record<string, unknown>): { ok: true; valor: ValoracionValida } | { ok: false; error: string } {
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, error: 'Elige una nota de 1 a 5.' };
  const comment = typeof b.comment === 'string' ? b.comment.trim() : '';
  if (comment.length < 5) return { ok: false, error: 'Escribe un comentario breve (mínimo 5 caracteres).' };
  if (comment.length > 1000) return { ok: false, error: 'El comentario es demasiado largo (máximo 1.000 caracteres).' };
  const { llego_puntual, cumplio_acordado, volveria_contratar } = b;
  if (typeof llego_puntual !== 'boolean' || typeof cumplio_acordado !== 'boolean' || typeof volveria_contratar !== 'boolean') {
    return { ok: false, error: 'Responde las 3 preguntas.' };
  }
  return { ok: true, valor: { rating, comment, llego_puntual, cumplio_acordado, volveria_contratar } };
}

/** Precio final que dice el cliente: opcional, en euros, entre 1 y 100.000. null si no lo pone. */
export function validarPrecio(x: unknown): { ok: true; valor: number | null } | { ok: false; error: string } {
  if (x === undefined || x === null || x === '') return { ok: true, valor: null };
  const n = typeof x === 'number' ? x : Number(String(x).replace(',', '.'));
  if (!Number.isFinite(n) || n < 1 || n > 100000) return { ok: false, error: 'Pon el precio en euros (entre 1 y 100.000) o déjalo en blanco.' };
  return { ok: true, valor: Math.round(n * 100) / 100 };
}
