import { TARIFAS, euros, rangoHoras } from '@/data/tarifasDj';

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
/** Los mismos importes de Turégano en número, para sumarlos en el cartel de
 *  /blog/disco-movil-verbenas-fiestas-pueblo. Presupuesto de los siete lotes. */
export const VERBENA = { presupuesto: 23600, discoMovil: 945, macroDisco: 1695, orquestaConDisco: 4495, orquesta: 13495 };
/** Contrato menor de servicios: tope por debajo del cual vale (art. 118 de la Ley 9/2017, BOE). */
export const CONTRATO_MENOR = { tope: '15.000 €', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2017-12902#a1-30' };
/** Albocàsser (Castellón): ocho noches de disco móvil en agosto de 2023 (exp. 862/2023)
 *  y una noche de orquesta con camión escenario en agosto de 2025 (exp. 544/2025). Sin IVA. */
export const ALBOCASSER = {
  discoOchoNoches: '3.500 €', orquestaNoche: '9.000 €',
  url: 'https://contratosmenores.es/or328-alcaldia-del-ayuntamiento-de-albocasser',
};
/** Ferias de Consuegra (Toledo), sept 2024: disco móvil cinco días, sin IVA. */
export const CONSUEGRA = {
  precio: '7.080 €',
  url: 'https://aytoconsuegra.es/wp-content/uploads/2024/09/20240912_DECRETO-2024-1292-Resolucion-PR_2024_1386-equipos-sonido-ferias.pdf',
};

/** Frase corta para las preguntas frecuentes: siempre la misma cifra. */
export const soloDjTexto = (h: number) =>
  `Solo el DJ, ${h} horas salen por ${rangoHoras(h)}, según la tarifa que publican ${TARIFAS.djs} DJs en XPEAK (${TARIFAS.fecha})`;
export const discoMovilTexto = (h: number) =>
  `una disco móvil sale por ${rangoDiscoMovil(h)} las ${h} horas, según las ${DISCO_MOVIL.n} que publican precio en XPEAK`;

/** Música en directo: guía de Musiqua, actualizada el 9 sep 2026. */
export const EN_VIVO = {
  solista: '400-700 €', duo: '600-1.000 €', trio: '1.000-2.000 €', banda: '2.000-4.000 €',
  url: 'https://www.musiqua.es/blog/cuanto-cuesta-dj-grupo-musica',
};
/** Los mismos precios en número, para el reparto de /blog/musica-en-vivo-para-bodas. */
export const EN_VIVO_NUM = { solista: [400, 700], trio: [1000, 2000], banda: [2000, 4000] } as const;
/** Cuarteto de cuerda Deamare (Madrid): precios «desde» de su web, leídos el 31 dic 2026. */
export const CUARTETO = { ceremonia: '1.205 €', conCoctel: '1.660 €', diferencia: '455 €', url: 'https://www.deamare.es/cuarteto-de-cuerda' };
/** Boda completa: encuesta de Raisin a 1.500 personas, contada por Euronews (27 jun 2026). */
export const BODA_TOTAL = {
  media: '32.355 €', catering: '7.126 €',
  /** En número, para la lista de invitados de /blog/cuanto-cuesta-una-boda-en-espana. */
  mediaNum: 32355, cateringNum: 7126, invitados: 108,
  url: 'https://es.euronews.com/cultura/2026/06/27/el-precio-del-si-quiero-en-espana-las-bodas-cuestan-10000-euros-mas-en-2026',
};
/** Comuniones 2026: Asociación Española de Consumidores y, para los extras,
 *  Cronoshare, las dos contadas por Vozpópuli. Leído el 27 dic 2026. */
export const COMUNION = {
  media: '6.800 €', cubierto: '90 €', cubiertoRango: '50-220 €', mago: '150-250 €', animacion: '180-250 €', mesaDulce: '110-230 €',
  url: 'https://www.vozpopuli.com/sociedad/las-comuniones-se-convierten-en-eventos-de-lujo-el-gasto-medio-ya-supera-los-6800-euros-al-mes.html',
};
/** Menús de empresa por persona. Madrid: carta de Navidad de 2026 de dos
 *  restaurantes. Barcelona: seis sitios con vino incluido. Leído el 27 dic 2026. */
export const MENU_EMPRESA = {
  madrid: '65-105 €', barcelona: '45-120 €',
  urlMadrid: 'https://www.vozpopuli.com/gastropoli/menus-de-navidad-2026-en-madrid-donde-celebrar-una-comida-o-cena-de-empresa-desde-65-euros-.html',
  urlBarcelona: 'https://barcelonaurbana.com/blog/cena-empresa-navidad-barcelona',
};

/** Camareros y personal de sala de XPEAK con precio publicado: función
 *  tarifas_publicas, 26 dic 2026 (14,5 / 18 / 23,75 €/h). Con menos de 5 no se publicaría. */
export const STAFF = { rango: '14,50-23,75 €', n: 6 };
/** Las mismas tarifas en número, para multiplicar por horas. */
export const STAFF_HORA = { p25: 14.5, p75: 23.75, n: STAFF.n };
/** Mago: guía de Cronoshare, la misma que enlaza /blog/mago-precio-eventos-espana. */
export const MAGO = { rango: '120-250 €', url: 'https://www.cronoshare.com/cuanto-cuesta/contratar-mago' };
