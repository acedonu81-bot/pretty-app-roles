/**
 * Lo que cuesta alquilar un fotomatón: tarifas que publican cuatro empresas en su web y
 * contratos públicos de Cataluña (registro de la Generalitat, con IVA). Leído el 1 ene 2027.
 */
const ficha = (id: string) => `https://contractaciopublica.cat/ca/detall-publicacio/${id}`;
export const TARIFAS_FOTOMATON = [
  { nombre: 'PhotoFest', sitio: 'Murcia', url: 'https://photofest.es/', clasico: { 2: 250, 3: 300 } },
  { nombre: 'Replay', sitio: 'Madrid', url: 'https://replayfotomaton.es/precios-alquiler-fotomaton-madrid/', clasico: { 2: 350, 3: 400 }, giro: { 2: 350, 3: 400 } },
  { nombre: 'Flaixmaton', sitio: 'Barcelona', url: 'https://flaixmaton.com/cuanto-cuesta-alquilar-fotomaton/', clasico: { 2: 396, 3: 490 }, giro: { 2: 490 } },
  { nombre: 'Fun Fotomatón', sitio: 'Elche', url: 'https://funfotomaton.com/precio-fotomaton-videomaton-bodas/', giro: { 3: 490 } },
] as { nombre: string; sitio: string; url: string; clasico?: Record<2 | 3, number>; giro?: { 2?: number; 3?: number } }[];
export const CONTRATOS_FOTOMATON = [
  { que: 'Cervelló', precio: 423.5, url: ficha('c398fe29-b819-4c81-a8ce-112c92817634/300927158') },
  { que: 'Lliçà de Vall', precio: 540, url: ficha('c273dc7e-a968-4a23-b237-added669726d/300979763') },
  { que: 'Masquefa', precio: 665.5, url: ficha('14b31c6d-01ac-4cbb-a34a-c68ac603eb58/300899050') },
  { que: 'Sabadell', precio: 751.41, url: ficha('e03cc79c-86ff-4287-a816-7bf71d324d5e/300927389') },
  { que: 'Segrià', precio: 800, url: ficha('a2a859ff-0364-4ae1-8fb2-11e506c52821/300913091') },
];
const rango = (xs: (number | undefined)[]) => { const v = xs.filter((x): x is number => x !== undefined); return `${Math.min(...v)}-${Math.max(...v)} €`; };
export const FOTOMATON = {
  dos: rango(TARIFAS_FOTOMATON.map(t => t.clasico?.[2])),
  tres: rango(TARIFAS_FOTOMATON.map(t => t.clasico?.[3])),
  giro: rango(TARIFAS_FOTOMATON.map(t => t.giro?.[3])),
  extra: rango(TARIFAS_FOTOMATON.map(t => t.clasico && t.clasico[3] - t.clasico[2])),
  publicos: `${Math.round(CONTRATOS_FOTOMATON[0].precio)}-${CONTRATOS_FOTOMATON[CONTRATOS_FOTOMATON.length - 1].precio} €`,
};
