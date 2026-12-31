import { euros } from '@/data/tarifasDj';

/**
 * Lo que pagaron universidades, ayuntamientos y centros de cultura de Cataluña por
 * fotografiar una sola noche o un solo acto (concierto, gala, fiesta), y por una
 * azafata para un acto. Con IVA, 2023-2026. Registro de contratos de la Generalitat
 * (datos abiertos, ybgg-dgi6), leído el 31 dic 2026. Fuera: fiestas mayores de
 * varios días, festivales enteros y encargos con vídeo.
 */
const ficha = (id: string) => `https://contractaciopublica.cat/ca/detall-publicacio/${id}`;
export const REGISTRO_CATALUNA = 'https://analisi.transparenciacatalunya.cat/d/ybgg-dgi6';

export const FOTO_NOCHE = [
  108.9, 111.08, 134.53, 145.2, 145.2, 154.88, 154.88, 163.35, 163.35, 163.35, 181.5, 205.7, 223.85, 254.1, 254.1, 260.15, 260.15, 260.15, 260.15, 260.15,
  266.71, 277.79, 278.3, 347.88, 405.35, 423.5, 423.5, 456.17, 508.2, 544.5, 544.5, 544.5, 610, 626.78, 665.5, 677.6,
];
export const cuantil = (xs: number[], f: number) => {
  const i = (xs.length - 1) * f, lo = Math.floor(i);
  return xs[lo] + (xs[Math.ceil(i)] - xs[lo]) * (i - lo);
};
const aDecenas = (n: number) => euros(Math.round(n / 10) * 10);
export const FOTO = {
  rango: `${aDecenas(cuantil(FOTO_NOCHE, 0.25))}-${aDecenas(cuantil(FOTO_NOCHE, 0.75))} €`,
  mitad: `${aDecenas(cuantil(FOTO_NOCHE, 0.5))} €`,
  concierto: '110-260 €', fiesta: '510-630 €', gala: '180-670 €',
};
export const CASOS_FOTO = [
  { que: 'La fiesta Tresor en el CCCB de Barcelona, abril de 2026', precio: '627 €', url: ficha('6c5eee76-2686-4766-a06e-a0c35ee2efa6/300846585') },
  { que: 'La Noche de los Museos en el CCCB, mayo de 2026', precio: '424 €', url: ficha('6c5eee76-2686-4766-a06e-a0c35ee2efa6/300846585') },
  { que: 'La cena de gala del comercio de El Morell, Tarragona, 2026', precio: '182 €', url: ficha('f1f7fd93-09fc-4b31-b1c5-b4a311c088aa/300729356') },
  { que: 'Un concierto en la catedral de Tortosa, 2025', precio: '163 €', url: ficha('f2ea545f-675b-4607-a2d8-2dbbf31a701b/300705968') },
];

/** Contratos que piden una sola azafata para un solo acto, en 2026. */
export const AZAFATA_ACTO = {
  rango: '223-268 €',
  casos: [
    { que: 'la presentación de una revista', url: ficha('d549b72a-4da9-4e70-8bc7-c4262181f064/300835332') },
    { que: 'un aniversario de castellers', url: ficha('c94edc58-26c1-46a9-932d-eefda24a9e16/300942980') },
    { que: 'una jornada en CosmoCaixa', url: ficha('50e3397a-5d17-4030-a044-f8f0a9c5d422/300824079') },
  ],
  arco: '1.846 €', urlArco: ficha('75259f92-3097-4b0f-9d25-9fc556decfdd/300851807'),
};
export const IFEMA_2027 = 'https://www.ifema.es/notas-prensa/ifema-madrid-2027-eventos-actividades';
