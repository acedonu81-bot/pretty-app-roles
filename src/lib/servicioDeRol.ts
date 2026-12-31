/**
 * Oficio de un profesional (profiles.role) -> lo que pide el particular en su
 * formulario. Para la solicitud directa desde un perfil o una tarjeta del
 * directorio (10 dic 2026): el formulario no pregunta el oficio, lo pone solo.
 */
const SERVICIO_POR_ROL: Record<string, string> = {
  dj: 'DJ',
  'disco-movil': 'Disco móvil',
  'grupo-musical': 'Música en directo',
  media: 'Fotógrafo / vídeo',
  fotografo: 'Fotógrafo / vídeo',
  staff: 'Camareros',
  camarero: 'Camareros',
  catering: 'Catering',
  'food-truck': 'Food truck',
  animador: 'Animación',
  mago: 'Animación',
  azafata: 'Azafatas',
  limpieza: 'Limpieza',
  alquiler: 'Alquiler de equipo',
  'alquiler-equipos': 'Alquiler de equipo',
  bailarin: 'Baile',
  humorista: 'Humorista',
  speaker: 'Presentador',
  'photo-booth': 'Photo booth',
  makeup: 'Maquillaje',
  maquillaje: 'Maquillaje',
  peluqueria: 'Peluquería',
  tecnico: 'Técnico de sonido',
  'tecnico-sonido': 'Técnico de sonido',
  event_manager: 'Organización del evento',
  'wedding-planner': 'Organización del evento',
  promotor: 'Promoción',
};

export function servicioDeRol(role: string | null | undefined): string {
  const r = (role ?? '').trim().toLowerCase();
  return SERVICIO_POR_ROL[r] ?? 'Presupuesto';
}

/**
 * Página /contratar-<oficio> -> servicio del formulario del particular. Sin entrada (maquillaje,
 * humorista, speaker…) el formulario general no sabe a quién mandarlo: esas páginas llevan al
 * directorio, donde se le pide presupuesto a una persona concreta (31 dic 2026).
 */
const SERVICIO_POR_PAGINA: Record<string, string> = {
  dj: 'DJ', 'disco-movil': 'Disco móvil', 'grupo-musical': 'Música en directo', fotografo: 'Fotógrafo / vídeo',
  camareros: 'Camareros', catering: 'Catering', 'food-truck': 'Food truck', azafata: 'Azafatas',
  mago: 'Animación', animador: 'Animación', animadores: 'Animación', payaso: 'Animación', payasos: 'Animación',
  'alquiler-equipos': 'Alquiler de equipo',
};

export const servicioDePagina = (slug: string): string | undefined => SERVICIO_POR_PAGINA[slug];
