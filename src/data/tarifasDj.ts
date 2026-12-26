import { estadisticasPrecio } from '@/lib/precioReal';

/**
 * Única fuente de los precios de DJ que se escriben en el blog, la calculadora
 * y public/llms.txt (tarifasDj.test.ts avisa si llms.txt se queda atrás).
 * Antes cada guía ponía su rango y las IAs encontraban cifras distintas para lo
 * mismo (auditoría GEO, 26 dic 2026).
 *
 * Tarifa por hora de cada DJ de XPEAK, sin nombres. Consulta del 26 dic 2026
 * con el mismo criterio que la función tarifas_publicas (la que usan en directo
 * las páginas de ciudad): perfiles dj aprobados, sin demos ni cuentas propias,
 * quitando los 0 y los 40 €/h (valor por defecto del alta).
 * Al actualizar: cambiar la lista y la fecha, y pasar los tests.
 */
export const TARIFAS_DJS = [
  15, 20, 25, 30, 35, 45, 50, 50, 50, 50, 50, 50, 55, 60, 60, 60, 60, 60, 60, 65, 65, 65, 70,
  75, 75, 80, 80, 80, 80, 90, 97, 100, 100, 100, 100, 100, 100, 100, 100, 120, 150, 150, 150, 200, 350, 400,
];

const st = estadisticasPrecio(TARIFAS_DJS)!;

export const TARIFAS = {
  p25: st.p25, mediana: st.tipico, p75: st.p75, min: st.min, max: st.max, djs: st.n, fecha: 'diciembre de 2026',
};

/** Solo los DJs de Madrid: lo mismo que enseña /contratar-dj/madrid, para que el
 *  blog de bodas en Madrid dé la misma cifra. Misma función y fecha. */
export const TARIFAS_MADRID = { p25: 50, p75: 90, djs: 25, fecha: 'diciembre de 2026' };

/** "200-400 €": horas por la tarifa de la mitad central de los DJs. */
export const rangoHoras = (horas: number) => `${horas * TARIFAS.p25}-${horas * TARIFAS.p75} €`;

/**
 * Servicio completo de boda (DJ con sonido, luces y montaje) en fichas de
 * Bodas.net de la Comunidad de Madrid, leídas el 26 dic 2026. Es otra cosa que
 * la tarifa por hora: por eso cuesta más y se dice siempre con su fuente.
 */
export const BODA_COMPLETA_MADRID = [
  { nombre: 'LI4M Eventos, Alcalá de Henares', precio: 'de 900 a 1.500 €', nota: 'El máximo, con sonido, iluminación y montaje', url: 'https://www.bodas.net/musica/li4m-eventos--e307125' },
  { nombre: 'ProDj Madrid, San Sebastián de los Reyes', precio: 'desde 900 €', nota: 'DJ, sonido, cabina, iluminación, montaje y transporte', url: 'https://www.bodas.net/musica/prodj-madrid--e74147' },
  { nombre: 'David del Moral DJ, Madrid', precio: 'desde 400 €', nota: 'Varios packs, desde solo el DJ', url: 'https://www.bodas.net/musica/david-del-moral-dj--e245346' },
];
