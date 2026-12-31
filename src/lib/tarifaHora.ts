// Tope de la tarifa en la BD (hourly_rate_range). 31 dic 2026: un disco móvil escribió un número
// mayor, el alta le falló tres veces con un aviso técnico en inglés y se fue sin terminar.
export const TARIFA_MAX = 9999;

export const tarifaPasada = (valor: string | number): boolean => Number(valor) > TARIFA_MAX;

export const AVISO_TARIFA = 'Ese precio es demasiado alto: el máximo son 9.999 €. ¿Has escrito aquí tu teléfono?';

/** Lo que se guarda: euros enteros, o null si está vacía o no es válida (se ve «A consultar»). */
export const tarifaParaGuardar = (valor: string): number | null => {
  const n = Math.round(parseFloat(valor));
  return n > 0 && n <= TARIFA_MAX ? n : null;
};
