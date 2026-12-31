/** Menús de comunión de seis sitios, por persona y con IVA, tal como salen en su
 *  folleto. Del más barato al más caro de cada sitio. Leído el 31 dic 2026. */
export const MENUS_COMUNION = [
  { id: 'marina', nombre: 'La Marina Resort', donde: 'Elche', anio: 2026, adulto: [52.5, 62.5], nino: [37, 37], url: 'https://www.samay.com/downloads/bautizosycomuniones2026lamarinaresort.pdf' },
  { id: 'eboli', nombre: 'Hotel Princesa de Éboli', donde: 'Pinto, Madrid', anio: 2027, adulto: [60, 75], nino: [27, 35], url: 'https://images.mirai.com/HOST/100380776/Dossier-Comuniones-2027-v22.pdf' },
  { id: 'only', nombre: 'Only YOU', donde: 'Valencia', anio: 2026, adulto: [65, 75], nino: [45, 45], url: 'https://www.onlyyouhotels.com/downloads/mice-comuniones-2026' },
  { id: 'zoo', nombre: 'Zoo de Madrid', donde: 'Madrid', anio: 2026, adulto: [76, 85], nino: [43, 53], url: 'https://www.zoomadrid.com/content/dam/zoo/files/eventos/Dossier_Comuniones_Zoo_Madrid_2026.pdf' },
  { id: 'parque', nombre: 'Parque de Atracciones', donde: 'Madrid', anio: 2026, adulto: [78, 87], nino: [45, 55], url: 'https://www.parquedeatracciones.es/content/dam/pam/files/dossiercomuniones.pdf' },
  { id: 'warner', nombre: 'Parque Warner', donde: 'Madrid', anio: 2026, adulto: [80, 89], nino: [47, 57], url: 'https://www.parquewarner.com/content/dam/war/files/dossiercomunioneswarner.pdf' },
];
const extremos = (que: 'adulto' | 'nino') => {
  const t = MENUS_COMUNION.flatMap(m => m[que]);
  return { min: Math.min(...t), max: Math.max(...t) };
};
const coma = (n: number) => String(n).replace('.', ',');
export const MENU_COMUNION = {
  adulto: `${coma(extremos('adulto').min)}-${coma(extremos('adulto').max)} €`,
  nino: `${coma(extremos('nino').min)}-${coma(extremos('nino').max)} €`,
};
/** Lo que cuesta comer en un sitio, con su menú barato (0) o con el caro (1). */
export const totalComunion = (m: (typeof MENUS_COMUNION)[number], adultos: number, ninos: number, caro: 0 | 1) => m.adulto[caro] * adultos + m.nino[caro] * ninos;
