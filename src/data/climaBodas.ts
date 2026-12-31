/**
 * Valores climatológicos normales de AEMET (1981-2010), leídos en su web el 31 dic 2026.
 * De enero a diciembre. `lluvia`: días con 1 mm o más. `max` y `min`: medias de las
 * máximas y de las mínimas diarias, en grados.
 */
const url = (k: string, l: string) => `https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=${l}&k=${k}`;
export const OVIEDO = {
  lluvia: [10.7, 10.3, 10.4, 12.2, 12.1, 8.3, 7.3, 7.8, 7.9, 11.3, 12.3, 11.7],
  url: url('ast', '1249I'),
};
export const CORDOBA = {
  max: [14.9, 17.4, 21.3, 22.8, 27.4, 32.8, 36.9, 36.5, 31.6, 25.1, 19.1, 15.3],
  min: [3.6, 4.9, 7.4, 9.3, 12.6, 16.5, 19.0, 19.4, 16.9, 13.0, 7.8, 5.5],
  lat: 37.88, lon: -4.78, url: url('and', '5402'),
};
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Reproductor de cabina CDJ-3000X: de 5 a 35 °C, según el fabricante (AlphaTheta, antes Pioneer DJ). */
export const CDJ = { tope: 35, url: 'https://docs.pioneerdj.com/manuals/CDJ_3000X_DRH1826A_addendum/' };

/** Temperatura aproximada a una hora (minutos desde medianoche): sube de la mínima, a las 7:00, a la máxima, a las 17:00. */
export function temperatura(max: number, min: number, minutos: number): number {
  const h = ((minutos / 60) % 24 + 24) % 24;
  const sube = h >= 7 && h <= 17;
  const parte = sube ? (1 - Math.cos((Math.PI * (h - 7)) / 10)) / 2 : (1 + Math.cos((Math.PI * ((h > 17 ? h : h + 24) - 17)) / 14)) / 2;
  return min + (max - min) * parte;
}

/** Qué días del mes llueven en el calendario de ejemplo: tantos como marca AEMET, repartidos. */
export function diasDeLluvia(mes: number): Set<number> {
  const total = DIAS_MES[mes], cuantos = Math.round(OVIEDO.lluvia[mes]);
  const dias = Array.from({ length: total }, (_, d) => ({ d, peso: ((d * 37 + mes * 53 + 11) % 97) + ((d % 5 === mes % 5) ? -20 : 0) }));
  return new Set(dias.sort((a, b) => a.peso - b.peso).slice(0, cuantos).map(x => x.d));
}
