// 16 dic 2026 (decisión de Daniel): en Madrid, el DJ o disco móvil que se da de alta
// entra pagando (no hay nivel base para altas nuevas) y deja su teléfono.
// Los que ya estaban en nivel base no se tocan.
const AREA_MADRID = [
  'madrid', 'alcalá de henares', 'alcobendas', 'getafe', 'leganés', 'móstoles',
  'torrejón de ardoz', 'alcorcón', 'fuenlabrada', 'pozuelo de alarcón', 'las rozas',
  'majadahonda', 'rivas-vaciamadrid', 'rivas vaciamadrid', 'san sebastián de los reyes',
  'parla', 'coslada', 'aranjuez',
];

const quitarTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

export const esCiudadMadrid = (ciudad: string): boolean => {
  const c = quitarTildes(ciudad.trim().toLowerCase());
  if (!c) return false;
  return c.includes('madrid') || AREA_MADRID.some(a => quitarTildes(a) === c);
};

export const altaEntraPagando = (rol: string, ciudad: string): boolean =>
  (rol === 'dj' || rol === 'disco-movil') && esCiudadMadrid(ciudad);

// Mismo criterio que Ajustes: 7 a 15 dígitos.
export const telefonoValido = (tel: string): boolean =>
  /^\d{7,15}$/.test(tel.replace(/[\s\-.()+]/g, ''));
