// Puntos por directos: constantes y progreso hacia la meta.
export const MIN_MINUTOS_DIRECTO = 59;
export const PUNTOS_POR_DIRECTO = 100;
export const META_PUNTOS = 1000;

export function progresoPuntos(total: number) {
  const t = Math.max(0, Math.floor(Number.isFinite(total) ? total : 0));
  const faltan = Math.max(0, META_PUNTOS - t);
  return {
    total: t,
    porcentaje: Math.min(100, Math.round((t / META_PUNTOS) * 100)),
    faltan,
    directosQueFaltan: Math.ceil(faltan / PUNTOS_POR_DIRECTO),
    completo: t >= META_PUNTOS,
  };
}
