import { PRECIOS_BODA, euros } from '@/data/preciosBodaCiudad';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

/**
 * Cifras de las guías de DJ que no son la tarifa por hora (26 dic 2026).
 * Cada una sale de un sitio que se puede abrir; el enlace lo pone PreciosDj.tsx.
 * Si una cifra no tiene fuente, no va en la guía.
 */

/** Discos móviles de XPEAK con precio publicado: función tarifas_publicas,
 *  26 dic 2026 (77,5 / 80 / 97,75 €/h). Con menos de 5 no se publicaría. */
export const DISCO_MOVIL = { p25: 78, p75: 98, n: 8 };
const aDecenas = (n: number) => euros(Math.round(n / 10) * 10);
/** "310-390 €", redondeado a decenas. */
export const rangoDiscoMovil = (h: number) => `${aDecenas(h * DISCO_MOVIL.p25)}-${aDecenas(h * DISCO_MOVIL.p75)} €`;

/** Convenio estatal de salas de fiesta y discotecas, tablas de 2026
 *  (BOE-A-2026-10862, 20 may 2026). Mínimos en bruto. */
export const CONVENIO_DJ = {
  residenteDia: '106,75 €', residenteMes: '1.865,18 €', djDia: '124,54 €', bolo: '155,80 €',
  url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-10862',
};

/** Fiestas de Turégano (Segovia), 2024: importes adjudicados, sin IVA. */
export const TUREGANO = {
  discoMovil: '945 €', macroDisco: '1.495-1.695 €', orquestaConDisco: '4.495 €', orquesta: '13.495 €',
  url: 'https://contratos.gobierto.es/licitaciones/4396905',
};
/** Ferias de Consuegra (Toledo), sept 2024: disco móvil cinco días, sin IVA. */
export const CONSUEGRA = {
  precio: '7.080 €',
  url: 'https://aytoconsuegra.es/wp-content/uploads/2024/09/20240912_DECRETO-2024-1292-Resolucion-PR_2024_1386-equipos-sonido-ferias.pdf',
};

/** Gasto medio en la música de la boda, provincia a provincia (Bodas.net). */
const medios = Object.values(PRECIOS_BODA).map(p => p.medio);
export const MUSICA_BODA = { rango: `${euros(Math.min(...medios))}-${euros(Math.max(...medios))} €`, zonas: medios.length };

/** Frase corta para las preguntas frecuentes: siempre la misma cifra. */
export const soloDjTexto = (h: number) =>
  `Solo el DJ, ${h} horas salen por ${rangoHoras(h)}, según la tarifa que publican ${TARIFAS.djs} DJs en XPEAK (${TARIFAS.fecha})`;
export const discoMovilTexto = (h: number) =>
  `una disco móvil sale por ${rangoDiscoMovil(h)} las ${h} horas, según las ${DISCO_MOVIL.n} que publican precio en XPEAK`;
