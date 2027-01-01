import { STAFF_HORA } from '@/data/preciosDjFuentes';
import { euros } from '@/data/tarifasDj';

/**
 * Precios de camareros, azafatas y maquillaje de las guías por ciudad
 * (27 dic 2026). Antes cada ciudad llevaba su tabla escrita a mano, sin fuente,
 * y comparaciones como «por debajo de la media nacional» que nadie había medido.
 * Regla: tarifa propia, BOE o precio publicado que se pueda abrir. Si no, no va.
 */

/** Salario mínimo por jornada suelta (contratos de hasta 120 días), con
 *  domingos, festivos y pagas incluidos. RD 126/2026 y RD 1013/2026, art. 4. */
export const MINIMO_JORNADA = {
  a2026: '57,82 €', a2027: '60,88 €',
  url: 'https://www.boe.es/eli/es/rd/2026/11/18/1013',
};

/** Nocturnidad en Madrid: art. 27 del convenio de hostelería (BOCM, 6 abr 2024).
 *  Camarero, nivel III: 1.250,91 € de base en 2025, las últimas tablas publicadas.
 *  Con 5 horas o más entre las 22 y las 8, toda la jornada cuenta como nocturna. */
export const NOCHE_MADRID = {
  base: 1250.91, hastaLasDoce: 0.01, desdeLasDoce: 0.25, horasMes: 160, todaDesde: 5,
  url: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2024/04/06/BOCM-20240406-2.PDF',
};
/** Plus de noche de un turno, en euros. Horas en minutos desde el mediodía anterior (22:00 = 1320, 2:00 = 1560). */
export function plusNoche(ini: number, fin: number): number {
  const n = NOCHE_MADRID, h = (a: number, b: number) => Math.max(0, Math.min(fin, b) - Math.max(ini, a)) / 60;
  const antes = h(1320, 1440), despues = h(1440, 1920), hora = n.base / n.horasMes;
  if (antes + despues >= n.todaDesde) return ((fin - ini) / 60) * hora * n.desdeLasDoce;
  return antes * hora * n.hastaLasDoce + despues * hora * n.desdeLasDoce;
}

/** «Maquillaje de novia» suelto, uno por salón, tal como lo publica Fresha en
 *  Madrid (20 salones), Barcelona (5) y Valencia (2). Sin packs ni pruebas.
 *  Leído el 27 dic 2026. */
export const NOVIA_MADRID = [40, 50.95, 59, 60, 60, 61.8, 65, 65, 75.5, 80, 90.99, 100, 100, 100, 120, 140, 140, 150, 200, 300];
const NOVIA_RESTO = [50, 85, 110, 150, 150, 150, 190];
export const NOVIA = [...NOVIA_MADRID, ...NOVIA_RESTO].sort((a, b) => a - b);
/** Mitad central redondeada a 5 €: "65-145 €". */
export const mitadCentral = (xs: number[]) => {
  const q = (f: number) => { const i = (xs.length - 1) * f; const lo = Math.floor(i); return Math.round((xs[lo] + (xs[Math.ceil(i)] - xs[lo]) * (i - lo)) / 5) * 5; };
  return `${q(0.25)}-${q(0.75)} €`;
};
export const MAQUILLAJE = {
  novia: mitadCentral(NOVIA), noviaMadrid: mitadCentral(NOVIA_MADRID),
  prueba: '40-120 €', invitada: '30-135 €',
  urls: { Madrid: 'https://www.fresha.com/lp/en/tt/bridal-makeup/in/es-madrid', Barcelona: 'https://www.fresha.com/lp/en/tt/bridal-makeup/in/es-barcelona', Valencia: 'https://www.fresha.com/lp/en/tt/bridal-makeup/in/es-valencia' },
};

/** Maquillaje en Marbella y Fuengirola: cuatro salones con precio en Fresha, leído el
 *  1 ene 2027. Novia 120, 120, 130 y 250 €; prueba 50 y 150 €; dama de honor 80 y 120 €. */
export const MARBELLA = {
  novia: '120-250 €', prueba: '50-150 €', invitada: '80-120 €',
  url: 'https://www.fresha.com/lp/en/tt/bridal-makeup/in/es-marbella',
};
export const respuestaMarbella = `El maquillaje de novia cuesta de ${MARBELLA.novia.replace('-', ' a ')} en los cuatro salones de Marbella y su zona que publican precio en Fresha. Es en el salón. La prueba va aparte, de ${MARBELLA.prueba.replace('-', ' a ')}, y el maquillaje de dama de honor, de ${MARBELLA.invitada.replace('-', ' a ')}. A domicilio pregunta por el desplazamiento.`;

/** "87-143 €": horas (de una persona o sumadas de un equipo) por la tarifa publicada. */
export const rangoPersonal = (horas: number) => `${euros(Math.round(horas * STAFF_HORA.p25))}-${euros(Math.round(horas * STAFF_HORA.p75))} €`;

export type OficioGuia = 'camareros' | 'azafatas' | 'maquillaje';

const hora = `entre 14,50 y 23,75 € la hora, según las ${STAFF_HORA.n} personas de sala y azafatas que publican su tarifa en XPEAK`;
const minimo = `Si la contratación es con nómina, el mínimo legal es de ${MINIMO_JORNADA.a2027} por jornada en 2027, más la Seguridad Social`;

/** Respuesta a «¿Cuánto cobra…?». La cifra es de toda España y se dice. */
export function respuestaOficio(oficio: OficioGuia, ciudad: string): string {
  if (oficio === 'camareros') return `Un camarero de eventos cobra ${hora}. Son tarifas de toda España: aún no hay bastantes en ${ciudad} para dar una propia. Una persona 6 horas sale por ${rangoPersonal(6)}. ${minimo}.`;
  if (oficio === 'azafatas') return `Una azafata de eventos cobra ${hora}. Son tarifas de toda España: aún no hay bastantes en ${ciudad} para dar una propia. Una jornada de 8 horas sale por ${rangoPersonal(8)}. Si vas con agencia, súmale su margen y pide que te lo desglosen.`;
  return ciudad === 'Madrid'
    ? `El maquillaje de novia cuesta ${MAQUILLAJE.noviaMadrid} en la mitad de los ${NOVIA_MADRID.length} salones de Madrid que publican su precio en Fresha. Es en el salón y sin prueba. A domicilio pregunta por el desplazamiento.`
    : `El maquillaje de novia cuesta ${MAQUILLAJE.novia} en la mitad de los ${NOVIA.length} salones de Madrid, Barcelona y Valencia que publican su precio en Fresha. Es en el salón y sin prueba. Para ${ciudad} tómalo como orientación y pregunta por el desplazamiento.`;
}

const noviaInvitada = (novia: string) => `Suele serlo, porque lleva más tiempo y casi siempre pide una prueba. En los salones que publican precio en Fresha, el de novia va de ${novia.replace('-', ' a ')} y el de invitada o madrina, de ${MAQUILLAJE.invitada.replace('-', ' a ')}. La prueba aparte cuesta de ${MAQUILLAJE.prueba.replace('-', ' a ')}.`;
export const respuestaNoviaInvitada = noviaInvitada(MAQUILLAJE.novia);
export const respuestaNoviaInvitadaMadrid = noviaInvitada(MAQUILLAJE.noviaMadrid);

/** Las mismas respuestas para las guías nacionales. */
export const respuestaCamareros = `Un camarero de eventos cobra ${hora}. Una persona 6 horas sale por ${rangoPersonal(6)}. ${minimo}.`;
export const respuestaAzafatas = `Una azafata de eventos cobra ${hora}. Una jornada de 8 horas sale por ${rangoPersonal(8)}. Si vas con agencia, súmale su margen y pide que te lo desglosen.`;
export const respuestaMaquillaje = `El maquillaje de novia cuesta ${MAQUILLAJE.novia} en la mitad de los ${NOVIA.length} salones de Madrid, Barcelona y Valencia que publican su precio en Fresha. Es en el salón y sin prueba, que aparte cuesta ${MAQUILLAJE.prueba}. A domicilio pregunta por el desplazamiento.`;

/** Para «¿es más caro en…?»: sin tarifas suficientes no se compara. */
export const respuestaComparar = (ciudad: string) =>
  `No hay bastantes tarifas publicadas en ${ciudad} para compararla con otras ciudades, y no queremos inventarnos la diferencia. Lo que sí mueve el precio es la fecha, las horas, los idiomas que pidas y el desplazamiento. Pide presupuesto a dos o tres con el mismo encargo y compara.`;
