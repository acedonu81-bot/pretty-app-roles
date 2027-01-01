// 16 dic 2026 (decisión de Daniel): en Madrid, el DJ o disco móvil que se da de alta
// entra pagando (no hay nivel base para altas nuevas) y deja su teléfono.
// Los que ya estaban en nivel base no se tocan.
// 20 dic 2026 (decisión de Daniel): Barcelona, igual que Madrid.
const AREA_MADRID = [
  'madrid', 'alcalá de henares', 'alcobendas', 'getafe', 'leganés', 'móstoles',
  'torrejón de ardoz', 'alcorcón', 'fuenlabrada', 'pozuelo de alarcón', 'las rozas',
  'majadahonda', 'rivas-vaciamadrid', 'rivas vaciamadrid', 'san sebastián de los reyes',
  'parla', 'coslada', 'aranjuez',
];

const AREA_BARCELONA = [
  'barcelona', 'badalona', "l'hospitalet de llobregat", 'hospitalet de llobregat', "l'hospitalet",
  'hospitalet', 'sabadell', 'terrassa', 'tarrasa', 'sitges', 'mataró', 'manresa',
  'santa coloma de gramenet', 'cornellà de llobregat', 'cornellà', 'sant boi de llobregat',
  'sant cugat del vallès', 'sant cugat', 'rubí', 'viladecans', 'castelldefels', 'gavà',
  'el prat de llobregat', 'granollers', 'cerdanyola del vallès', 'mollet del vallès',
  'esplugues de llobregat', 'vilanova i la geltrú', 'vic', 'igualada', 'vilafranca del penedès',
];

// 26 dic 2026 (decisión de Daniel): Andalucía también. Las ocho provincias se buscan en
// todo el texto; los municipios, por nombre exacto («San Fernando de Henares» no es este).
const AREA_ANDALUCIA = [
  'andalucia', 'dos hermanas', 'alcala de guadaira', 'utrera', 'mairena del aljarafe', 'ecija', 'la rinconada', 'marbella', 'jerez de la frontera', 'jerez', 'algeciras', 'san fernando', 'el puerto de santa maria', 'chiclana', 'chiclana de la frontera', 'la linea de la concepcion', 'sanlucar de barrameda', 'puerto real', 'fuengirola', 'torremolinos', 'benalmadena', 'estepona', 'mijas', 'velez-malaga', 'rincon de la victoria', 'antequera', 'ronda', 'nerja', 'motril', 'almunecar', 'armilla', 'roquetas de mar', 'el ejido', 'vicar', 'nijar', 'adra', 'linares', 'ubeda', 'andujar', 'lucena', 'puente genil', 'montilla', 'lepe', 'almonte', 'isla cristina', 'ayamonte', 'moguer',
];
const RE_ANDALUCIA = /sevilla|malaga|granada|cordoba|cadiz|huelva|jaen|almeria|andaluc/;

// Mismas palabras que city_ref_from_zone en la BD: quien sale en el directorio de Madrid
// o Barcelona es quien paga. La BD repite esta regla en es_zona_de_pago().
const RE_MADRID = /mostoles|alcala de henares|getafe|leganes|alcorcon|fuenlabrada|torrejon|parla|alcobendas|las rozas|pozuelo|majadahonda|rivas|madrid/;
const RE_BARCELONA = /badalona|hospitalet|sabadell|terrassa|sitges|mataro|manresa|barcelona/;

const quitarTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

export const esCiudadMadrid = (ciudad: string): boolean => {
  const c = quitarTildes(ciudad.trim().toLowerCase());
  if (!c) return false;
  return RE_MADRID.test(c) || AREA_MADRID.some(a => quitarTildes(a) === c);
};

export const esCiudadBarcelona = (ciudad: string): boolean => {
  const c = quitarTildes(ciudad.trim().toLowerCase().replace(/’/g, "'"));
  if (!c) return false;
  return RE_BARCELONA.test(c) || AREA_BARCELONA.some(a => quitarTildes(a) === c);
};

export const esZonaAndalucia = (ciudad: string): boolean => {
  const c = quitarTildes(ciudad.trim().toLowerCase().replace(/^otra:\s*/, ''));
  if (!c) return false;
  return RE_ANDALUCIA.test(c) || AREA_ANDALUCIA.includes(c);
};

/** Ciudad de pago en la que cae el alta, para el texto y la medición; null si no es de pago. */
export const zonaDePago = (ciudad: string): 'Madrid' | 'Barcelona' | 'Andalucía' | null =>
  esCiudadMadrid(ciudad) ? 'Madrid' : esCiudadBarcelona(ciudad) ? 'Barcelona' : esZonaAndalucia(ciudad) ? 'Andalucía' : null;

/** DJ o disco móvil de una zona de pago: le toca el mes de prueba al activar su primer plan. */
export const djEnZonaDePago = (rol: string, ciudad: string): boolean =>
  (rol === 'dj' || rol === 'disco-movil') && zonaDePago(ciudad) !== null;

/**
 * ¿El plan se paga al darse de alta? No desde el 1 ene 2027 (Daniel): se pide al contestar la
 * primera solicitud, que tarda 43 días de mediana, más que el mes de prueba. Para volver a
 * cobrar en la entrada: true aquí y deshacer la migración 20270102120000.
 */
export const PLAN_AL_ENTRAR: boolean = false;
export const altaEntraPagando = (rol: string, ciudad: string): boolean => PLAN_AL_ENTRAR && djEnZonaDePago(rol, ciudad);

// Mismo criterio que Ajustes: 7 a 15 dígitos.
export const telefonoValido = (tel: string): boolean =>
  /^\d{7,15}$/.test(tel.replace(/[\s\-.()+]/g, ''));
