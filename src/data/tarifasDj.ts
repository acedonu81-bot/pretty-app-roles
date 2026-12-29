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
export const TARIFAS_MADRID = { p25: 50, mediana: 65, p75: 90, djs: 24, fecha: 'diciembre de 2026' };

/** "200-400 €": horas por la tarifa de la mitad central de los DJs. */
export const rangoHoras = (horas: number) => `${horas * TARIFAS.p25}-${horas * TARIFAS.p75} €`;

/** Miles con punto siempre: toLocaleString('es-ES') deja «1250» sin él. */
export const euros = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
