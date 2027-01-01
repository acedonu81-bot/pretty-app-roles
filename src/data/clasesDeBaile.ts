/**
 * Lo que se paga por baile, con IVA: contratos públicos de Cataluña (registro de la
 * Generalitat, ybgg-dgi6) y las escuelas de Barcelona que recoge Barcelona Urbana el
 * 26 dic 2026. Leído el 31 dic 2026.
 */
const ficha = (id: string) => `https://contractaciopublica.cat/ca/detall-publicacio/${id}`;
export const BAILE = {
  /** 26 clases de bachata de una hora: 943,80 €. */
  hora: { precio: '36 €', total: 943.8, sesiones: 26, que: 'Cunit', url: ficha('b7a05071-555d-489d-90fa-eecf9f344b1a/300770463') },
  /** Seis talleres de bachata en la calle, verano de 2026: 2.800 €. */
  taller: { precio: '467 €', total: 2800, sesiones: 6, que: 'Castell-Platja d’Aro', url: ficha('dff46091-67d2-4cff-b333-b0b940ca5006/300829818') },
  /** Dos clases magistrales de hora y media con bailarines de Brodas Bros, 2026: 798,60 €. */
  magistral: { precio: '399 €', total: 798.6, sesiones: 2, que: 'Granollers', url: ficha('53d01fd1-834c-4525-ab4a-737a478b1b11/300908312') },
  gala: { precio: '200 €', que: 'Reus', url: ficha('ba38248e-585a-4a0b-9764-206f381180b8/300657998') },
  fiesta: { precio: '901 €', que: 'Puigpelat', url: ficha('eaedd513-4616-438e-8acc-6545bd0d5dd1/300607503') },
  trimestre: '90-174 €', pruebaPareja: '45 €', urlEscuelas: 'https://barcelonaurbana.com/blog/clases-salsa-bachata-barcelona',
} as const;
