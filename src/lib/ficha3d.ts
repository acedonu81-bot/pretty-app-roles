// Ficha 3D (17 dic 2026): en la tarjeta del directorio el DJ sale recortado de su foto, hacia
// el cliente, sobre un fondo de color. Solo lo llevan los perfiles Premium con recorte y, unos
// días, dos de prueba. Es solo visual: no toca el orden del directorio ni ninguna regla de plan.
// Los Premium ya llevan el aro dorado y la etiqueta "Destacado" (Destacado.tsx, obligatoria por
// normativa): la ficha 3D no la sustituye ni la oculta.
//
// Ficha XDS 63,4 (gate no superado: Confianza 3, Problema real 3); Daniel decidió el 17 dic
// construirla igualmente. Death line: si de 5 DJs consultados menos de 3 la quieren, se quita.
//
// Cada recorte se hizo en local con la foto del perfil que figura en `foto`. Si el DJ cambia de
// foto, el recorte ya no es suyo: se deja de usar hasta que se rehaga (ver ficha3dDe).
import { planDe } from '@/lib/ventajasPlan';
import { GANADOR_CONCURSO_ID } from '@/lib/concursoMadrid';

export type Recorte = {
  /** Trozo del nombre del archivo de la foto de perfil de la que sale el recorte. */
  foto: string;
  src: string;
  /** Colores del fondo de la tarjeta. */
  c1: string;
  c2: string;
  /** Cuánto crece el DJ al salir (1 = nada). */
  pop?: number;
  /** Prueba propia con fecha de fin (p. ej. un mes por haber contratado un plan de pago). */
  hasta?: Date;
};

const ALVANY_ID = 'f131e147-b001-47d6-b2ca-7ad28badac20';
const MONTES_ID = '3f851084-44d3-4867-9e98-008b6893e448';
const MARCOS_ID = '1440f39d-bd72-46b8-8761-2b3b192a5875';

export const RECORTES_3D: Record<string, Recorte> = {
  // Premium activo.
  [ALVANY_ID]: { foto: 'FCF81BC1-858A-4DC8-86DA-D72F00B0F30B', src: `/recortes3d/${ALVANY_ID}.webp`, c1: '#b45309', c2: '#312e81', pop: 1.5 },
  // Pruebas (no son Premium).
  [GANADOR_CONCURSO_ID]: { foto: '3B464923-C1B1-41AE-87DA-1535B1AF92F3', src: `/recortes3d/${GANADOR_CONCURSO_ID}.webp`, c1: '#5b21b6', c2: '#0f766e', pop: 1.22 },
  // Montes of Music (disco móvil, plan Profesional desde el 16 dic): un mes de prueba. Su foto de
  // perfil es una pista de baile sin nadie que recortar, así que el recorte sale de su foto de
  // portfolio IMG_6812 (el DJ y su mesa, contorno a mano) y `foto` apunta a la foto de perfil actual.
  [MONTES_ID]: { foto: '1797421617871', src: `/recortes3d/${MONTES_ID}.webp`, c1: '#7c2d12', c2: '#4c1d95', pop: 1.18, hasta: new Date('2027-01-17T23:59:59+01:00') },
  [MARCOS_ID]: { foto: 'IMG_8757', src: `/recortes3d/${MARCOS_ID}.webp`, c1: '#1d4ed8', c2: '#7c3aed', pop: 1.45 },
};

/** Los dos de prueba: el ganador del concurso y un DJ del final de la lista con bio y precio. */
export const PRUEBA_FICHA_3D: readonly string[] = [GANADOR_CONCURSO_ID, MARCOS_ID];
/** Hasta cuándo dura la prueba: pasada esta fecha dejan de llevarla solos. */
export const PRUEBA_HASTA = new Date('2026-12-24T23:59:59+01:00');

export function ficha3dDe(
  userId: string | null | undefined,
  tier: string | null | undefined,
  foto: string | null | undefined,
  ahora: Date = new Date(),
): Recorte | null {
  if (!userId || !foto) return null;
  const r = RECORTES_3D[userId];
  if (!r || !foto.includes(r.foto)) return null;
  if (planDe(tier) === 'business') return r;
  if (PRUEBA_FICHA_3D.includes(userId) && ahora <= PRUEBA_HASTA) return r;
  if (r.hasta && ahora <= r.hasta) return r;
  return null;
}
