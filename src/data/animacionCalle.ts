import { euros } from '@/data/tarifasDj';
/** Zancos y circo: contratos de ayuntamientos de Cataluña (registro de la Generalitat), con IVA. Leído el 1 ene 2027. */
const ficha = (id: string) => `https://contractaciopublica.cat/ca/detall-publicacio/${id}`;
export const ZANCOS = [
  { que: 'Sant Esteve Sesrovires', precio: 605, url: ficha('e69a00e5-eb75-4b75-808a-1fc4609318c3/300583444') },
  { que: 'Maçanet de la Selva', precio: 907.5, url: ficha('b443b9e1-4f70-4321-aaa1-3b1b521df694/300800833') },
  { que: 'Torredembarra', precio: 943.8, url: ficha('ac5ae971-002f-4496-a480-f7e27d468239/300876273') },
  { que: 'L’Ametlla de Mar', precio: 1089, url: ficha('f7fa65d4-ca52-4eb5-9e39-36c85b378c68/300539963') },
  { que: 'Viladecans', precio: 1815, url: ficha('cf6e3680-b7d0-4ae1-afb3-8f51d4f0827a/300748665') },
  { que: 'Puigpelat, cuatro zancudos', precio: 2178, url: ficha('fded3bbb-397a-4eb7-9d41-3569a86e301d/300925726') },
];
/** Espectáculos de circo que contrató Esparreguera para su festival. */
export const CIRCO = [
  { que: 'El petit circ', precio: 871.2, url: ficha('b194ebc3-d6f4-4b2e-97e3-5e6ed8aa1b91/300320716') },
  { que: 'La Paradeta', precio: 1542.75, url: ficha('a743e90d-314c-44f3-99d2-1888efad541b/300198624') },
  { que: 'La carpa invisible', precio: 2662, url: ficha('a1696654-6db6-4f9f-9e15-b9e5f7d6e46f/300258233') },
  { que: 'Clam', precio: 3300, url: ficha('059262e3-052f-4325-ad1f-afcae58a4454/300928918') },
];
const rango = (x: { precio: number }[]) => `${euros(Math.round(x[0].precio))}-${euros(Math.round(x[x.length - 1].precio))} €`;
export const ANIMACION_CALLE = { zancos: rango(ZANCOS), circo: rango(CIRCO) };
