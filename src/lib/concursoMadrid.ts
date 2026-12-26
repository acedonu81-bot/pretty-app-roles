/**
 * Quién puede inscribirse en el Concurso DJ XPEAK Madrid. Las bases piden
 * residir en la Comunidad de Madrid y hasta el 13 oct 2026 no se comprobaba
 * en ningún sitio: entraba cualquier DJ con foto y bio. `region` la deriva la
 * BD de la ciudad del perfil ('Madrid' = Comunidad de Madrid, incluidos los
 * pueblos como Alcalá) y solo queda vacía si la ciudad es "España".
 * Es lo que declara el DJ: la prueba real se pide al ganador (ver bases).
 */
type PerfilConcurso = { photo_url: string | null; bio: string | null; region: string | null };

export function estadoInscripcionMadrid(perfiles: PerfilConcurso[]): 'ok' | 'falta_perfil' | 'fuera_de_madrid' {
  if (!perfiles.some(p => !!p.photo_url?.trim() && !!p.bio?.trim())) return 'falta_perfil';
  if (!perfiles.some(p => p.region === 'Madrid')) return 'fuera_de_madrid';
  return 'ok';
}

/** Plazo de inscripción y votos (hora de Madrid). Única fuente de las fechas:
 *  la página, los banners de Inicio y Feed y la etiqueta del menú se apagan
 *  a la vez al cerrar. */
export const ABRE_CONCURSO = new Date('2026-10-13T00:00:00+02:00');
export const CIERRA_CONCURSO = new Date('2026-11-03T00:00:00+01:00');

export function concursoActivo(ahora: Date = new Date()): boolean {
  return ahora >= ABRE_CONCURSO && ahora < CIERRA_CONCURSO;
}

/** Del cierre al anuncio del ganador (9 nov): los banners enseñan a los 3 con
 *  más me gusta mientras se revisan los votos y el jurado escucha. */
export const FIN_REVISION_CONCURSO = new Date('2026-11-10T00:00:00+01:00');

export function concursoEnRevision(ahora: Date = new Date()): boolean {
  return ahora >= CIERRA_CONCURSO && ahora < FIN_REVISION_CONCURSO;
}

/** Ganador de la primera edición (anunciado el 9 nov 2026). Su cabecera de
 *  artista sale en el panel (Inicio y Feed) hasta FIN_GANADOR_PANEL, en lugar
 *  del banner de finalistas; luego se apaga sola. No se borra nada para
 *  reutilizarlo en la siguiente edición. */
export const GANADOR_CONCURSO_ID = 'ab1f4291-68d7-40e7-bde4-9b652151f061';

/** Sello permanente del ganador en su ficha (23 nov 2026, Zulo Creativo). Por user_id. */
export function premioConcursoDe(userId: string | null | undefined): string | null {
  return userId === GANADOR_CONCURSO_ID ? 'Ganador del 1er Concurso DJ XPEAK Madrid' : null;
}
/** Nombre y ficha del ganador para las páginas públicas del concurso. */
export const GANADOR_CONCURSO = { nombre: 'Zulo Creativo', ficha: '/p/zulo-creativo' };
export const ANUNCIO_GANADOR = new Date('2026-11-09T00:00:00+01:00');
export const FIN_GANADOR_PANEL = new Date('2026-11-17T00:00:00+01:00');

/** Ya hay ganador: las páginas públicas dejan de invitar a inscribirse y a votar. */
export function concursoTerminado(ahora: Date = new Date()): boolean {
  return ahora >= ANUNCIO_GANADOR;
}

export function ganadorEnPanel(ahora: Date = new Date()): boolean {
  return ahora >= ANUNCIO_GANADOR && ahora < FIN_GANADOR_PANEL;
}
