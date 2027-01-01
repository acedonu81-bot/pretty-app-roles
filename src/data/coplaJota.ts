/** Versos para montar una copla de jota. `cortes` separa las sílabas tal como se cantan, con las sinalefas hechas. */
export interface Verso { texto: string; cortes: string; rima?: string }
export const VERSOS: [Verso, Verso, Verso][] = [
  [
    { texto: 'Hoy que os casáis en Zaragoza', cortes: 'Hoy|queos|ca|sáis|en|Za|ra|go|za' },
    { texto: 'Por la ribera del Ebro', cortes: 'Por|la|ri|be|ra|del|E|bro' },
    { texto: 'En la plaza del Pilar', cortes: 'En|la|pla|za|del|Pi|lar' },
  ],
  [
    { texto: 'se ha parado el viento', cortes: 'seha|pa|ra|doel|vien|to', rima: 'e-o' },
    { texto: 'ya están cantando la jota', cortes: 'yaes|tán|can|tan|do|la|jo|ta', rima: 'o-a' },
    { texto: 'os vio pasar la mañana', cortes: 'os|vio|pa|sar|la|ma|ña|na', rima: 'a-a' },
  ],
  [
    { texto: 'y las campanas de la torre', cortes: 'y|las|cam|pa|nas|de|la|to|rre' },
    { texto: 'y hasta el cierzo se ha callado', cortes: 'yhas|tael|cier|zo|seha|ca|lla|do' },
    { texto: 'y el suegro llora a escondidas', cortes: 'yel|sue|gro|llo|raaes|con|di|das' },
  ],
  [
    { texto: 'y que vivan los novios', cortes: 'y|que|vi|van|los|no|vios', rima: 'o-o' },
    { texto: 'porque se casa mi hermana', cortes: 'por|que|se|ca|sa|miher|ma|na', rima: 'a-a' },
    { texto: 'por no estropear la boda', cortes: 'por|noes|tro|pe|ar|la|bo|da', rima: 'o-a' },
  ],
];
const AGUDA = /([áéíóú][ns]?|[^aeiouns\s])$/;
/** Las que se cuentan al cantar: si el verso acaba en aguda, suma una. */
export const silabas = (v: Verso) => v.cortes.split('|').length + (AGUDA.test(v.texto) ? 1 : 0);
/** Orden de los siete trozos cuando se canta: 2-1-2-3-4-4-1. */
export const ORDEN_CANTO = [1, 0, 1, 2, 3, 3, 0];
