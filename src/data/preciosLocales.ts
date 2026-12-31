/** Precios que publican en su web tres tipos de local de la guía de Madrid, leídos el 31 dic 2026. */
export const SALA_PRIVADA = {
  /** Hasta cuántas personas cabe cada sala y desde cuánto. */
  tramos: [[20, 450], [25, 550], [30, 660], [40, 850], [60, 1100], [100, 1350]] as const,
  url: 'https://privadosmadrid.com',
};
/** Dos horas de barra libre de cerveza, vino y refrescos, por persona. */
export const BARRA_LIBRE = [
  { bar: 'Marvelous Bar', precio: 9, url: 'https://www.marvelousbar.es/' },
  { bar: 'Bar Daily', precio: 11, url: 'https://bardaily.com/local-barra-libre-madrid-cerveza-cumpleanos' },
  { bar: 'Pizpireta', precio: 12, url: 'https://pizpiretabar.com/precios-pizpireta' },
] as const;
/** Plan de fin de semana del Poblado Medieval, por persona, mínimo siete. */
export const FIN_DE_SEMANA = { precio: 152, minimo: 7, url: 'https://www.pobladomedieval.es/' };

export const salaPara = (n: number) => (SALA_PRIVADA.tramos.find(([caben]) => n <= caben) ?? SALA_PRIVADA.tramos[SALA_PRIVADA.tramos.length - 1])[1];
