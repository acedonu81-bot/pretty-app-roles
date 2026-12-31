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

/** Castillos Hinchables Madrid, IVA incluido y un día: recogerlo tú, con transporte y montaje, y con monitor 2 o 3 h. */
export const HINCHABLES = {
  url: 'https://castilloshinchablesmadrid.es/alquiler-castillos-hinchables-baratos-madrid/',
  mediano: [70, 110, 170, 200], tobogan: [90, 140, 200, 230], combo: [190, 270, 330, 360],
};
/** Animación Infantil Valencia, página de comuniones: hinchable acuático mediano y una animadora, tres horas. «Desde». No aclara el IVA. */
export const HINCHABLE_Y_ANIMADORA = { url: 'https://animacioninfantilvalencia.es/animacion-infantil-comuniones-valencia/', tresHoras: 265 };
/** OCU, «Los peligros de los castillos hinchables». */
export const OCU_HINCHABLES = { url: 'https://www.ocu.org/consumo-familia/bebes/noticias/castillos-hinchables', viento: 38, monitores: 2 };
