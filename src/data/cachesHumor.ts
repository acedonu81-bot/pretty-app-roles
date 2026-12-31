import { euros } from '@/data/tarifasDj';

/**
 * Lo que pagaron ayuntamientos y otras entidades públicas de Cataluña por un
 * monólogo o una actuación de humor suelta, con IVA, 2023-2026. Sale del registro
 * de contratos de la Generalitat (datos abiertos, ybgg-dgi6), leído el 31 dic 2026.
 * Fuera: teatro, charlas, monólogos históricos, ciclos y sonido.
 */
export const CACHES_HUMOR = [
  532.4, 560.23, 605, 605, 605, 605, 847, 907.5, 1028.5, 1060, 1149.5, 1149.5, 1149.5, 1250, 1331, 1361.25, 1391.5, 1422.96, 1512.5, 1536.7,
  1633.5, 1815, 1815, 1815, 1875.5, 1996.5, 2057, 2178, 2250.6, 2405.48, 2420, 2504.7, 2662, 2662, 3388, 3388, 3569.5, 3630, 4235, 5203, 5445,
  5445, 6352.5, 10890, 14520,
];
const cuantil = (f: number) => {
  const i = (CACHES_HUMOR.length - 1) * f, lo = Math.floor(i);
  return CACHES_HUMOR[lo] + (CACHES_HUMOR[Math.ceil(i)] - CACHES_HUMOR[lo]) * (i - lo);
};
const aDecenas = (n: number) => euros(Math.round(n / 10) * 10);
export const HUMOR = {
  rango: `${aDecenas(cuantil(0.25))}-${aDecenas(cuantil(0.75))} €`, media: cuantil(0.5), mitad: `${euros(cuantil(0.5))} €`,
  pequeno: '530-910 €',
  url: 'https://analisi.transparenciacatalunya.cat/d/ybgg-dgi6',
  /** Contratos menores del Ayuntamiento de Madrid: monólogo del 8 de marzo de 2025 y
   *  presentadora-monologuista de una entrega de premios, noviembre de 2021. */
  madridActo: '726 €', madridPremios: '1.815 €',
  urlMadrid: 'https://datos.madrid.es/dataset/300253-0-contratos-actividad-menores',
};

const ficha = (id: string) => `https://contractaciopublica.cat/ca/detall-publicacio/${id}`;
/** Las seis actuaciones que se adivinan en la pieza. */
export const CASOS_HUMOR = [
  { donde: 'Sentmenat, Barcelona', que: 'Un monólogo en un pueblo del Vallès', cuando: '2025', precio: 560.23, url: ficha('8bb58e5a-8333-4764-a6ad-1fad3ecaf228/300556287'), dice: 'Nombre por conocer, sala pequeña, una hora. Así empiezan casi todos.' },
  { donde: 'Manresa', que: 'Un monologuista en un acto del ayuntamiento', cuando: '8 de marzo de 2025', precio: 1331, url: ficha('879ed204-142d-4269-9c01-4c55bddc1fc6/300717251'), dice: 'Es un acto con público que no ha pagado entrada. Se parece a tu cena más de lo que crees.' },
  { donde: 'Universidad de Girona', que: 'Un humorista en un congreso de turismo', cuando: 'marzo de 2023', precio: 1815, url: ficha('0c923443-c2b1-4f85-b6f5-b8719eab65c6/200116201'), dice: 'Congreso, día laborable, público de trabajo. Lo más parecido a una empresa de toda la lista.' },
  { donde: 'Vallirana, Barcelona', que: 'Un monologuista en la gala del deporte', cuando: 'noviembre de 2023', precio: 2662, url: ficha('1456d5d8-64c9-4973-9e97-3a3575cd358b/300409505'), dice: 'Una gala se cobra más: hay que llenar los ratos entre premio y premio.' },
  { donde: 'Deltebre, Tarragona', que: 'Un humorista en las fiestas de agosto', cuando: '9 de agosto de 2026', precio: 6352.5, url: ficha('d337d77a-d1d2-44f4-9f9e-5ef9e87ec97c/300920208'), dice: 'Agosto y plaza llena. Es la noche en la que le quieren todos los pueblos.' },
  { donde: 'Salou, Tarragona', que: 'Carlos Latre, en el pregón de la fiesta mayor', cuando: 'enero de 2025', precio: 14520, url: ficha('2fde4e35-2e34-4644-9877-4c65c489c72b/300362386'), dice: 'Aquí pagas el chiste y la tele. La mitad del público viene por el nombre.' },
];
