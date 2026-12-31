/** Hora de la puesta de sol (minutos desde medianoche, hora oficial de la zona) para un día y un sitio.
 *  Fórmula de la NOAA; se queda a un par de minutos de los calendarios. Los montes de alrededor no cuentan. */
export function puestaDeSol(fecha: Date, lat: number, lon: number, zona = 'Europe/Madrid'): number {
  const rad = Math.PI / 180;
  const inicio = Date.UTC(fecha.getUTCFullYear(), 0, 0);
  const dia = Math.floor((Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth(), fecha.getUTCDate()) - inicio) / 864e5);
  const g = (2 * Math.PI / 365) * (dia - 1 + 0.25);
  const ecuacion = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const angulo = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
  const utc = 720 - 4 * (lon - angulo) - ecuacion;
  const momento = new Date(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth(), fecha.getUTCDate()) + Math.round(utc) * 6e4);
  const [h, m] = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zona }).format(momento).split(':').map(Number);
  return h * 60 + m;
}
export const enHora = (min: number) => `${Math.floor(min / 60) % 24}:${String(Math.round(min) % 60).padStart(2, '0')}`;

/** Grados del sol sobre el horizonte a una hora oficial (minutos desde medianoche). Negativo: ya se ha puesto. */
export function alturaSol(fecha: Date, min: number, lat: number, lon: number, zona = 'Europe/Madrid'): number {
  const rad = Math.PI / 180;
  const dia0 = Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth(), fecha.getUTCDate());
  const dia = Math.floor((dia0 - Date.UTC(fecha.getUTCFullYear(), 0, 0)) / 864e5);
  const g = (2 * Math.PI / 365) * (dia - 1);
  const ecuacion = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const horaLocal = Number(new Intl.DateTimeFormat('es-ES', { hour: '2-digit', hourCycle: 'h23', timeZone: zona }).format(new Date(dia0 + 432e5)));
  const utc = min - (horaLocal - 12) * 60;
  const angulo = ((utc + ecuacion + 4 * lon) / 4 - 180) * rad;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(angulo)) / rad;
}
