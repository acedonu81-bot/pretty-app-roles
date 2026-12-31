import { euros } from '@/data/tarifasDj';

/** Animación infantil: tarifas que publican las propias empresas en su web. Leídas el 31 dic 2026.
 *  Todas sin IVA (21 %), salvo Bichitos, que no lo aclara. Ninguna cifra del artículo se escribe a mano. */
export const eur = (n: number) => `${euros(n)} €`;

/** Cuchufleta, Madrid: [1, 2 y 3 animadores] por horas. Juegos, pintacaras y globos incluidos. */
export const CUCHUFLETA = {
  url: 'https://www.fiestascuchufleta.es/tarifas/',
  horas: { 1: [130, 200, 270], 2: [150, 240, 330], 3: [180, 290, 410], 4: [220, 350, 490] } as Record<number, [number, number, number]>,
  /** Niños que admite cada equipo. */
  tope: [12, 25, 40] as const,
  show: 30, fuera: 20, noche: 10, mago30: 210, mago50: 260,
};
/** Animaciones Infantiles Musicales, Madrid: dos horas con 1, 2 y 3 animadores. Uno por cada diez niños. */
export const MUSICALES = { url: 'https://animacionesinfantilesmusicales.com/animaciones-infantiles-en-madrid/', dosHoras: [150, 230, 310] as const };
export const BICHITOS = { url: 'https://animacionesbichitos.com/eventos/', dosHoras: 150 };
/** Animarius, Barcelona: un animador con equipo de sonido, de 5 a 15 niños. */
export const ANIMARIUS = { url: 'https://animarius.com/animadores-barcelona-fiestas-infantiles', dosHoras: 325 };
/** Superanimaciones: el maquillaje de fantasía pide como poco cinco minutos por niño. */
export const MINUTOS_CARA = { n: 5, url: 'https://www.superanimaciones.com/precios-fiestas-infantiles/' };
export const conIva = (n: number) => Math.round(n * 1.21);
