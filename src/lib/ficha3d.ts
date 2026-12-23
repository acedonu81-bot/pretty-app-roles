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

/**
 * INTERRUPTOR GENERAL. En false la ficha 3D desaparece de todas las tarjetas a la vez (dashboard,
 * directorio público y páginas de ciudad), porque todas pasan por ficha3dDe. Hace falta desplegar.
 */
export const FICHA_3D_ACTIVA = true;

export type Recorte = {
  /** Trozo del nombre del archivo de la foto de perfil de la que sale el recorte. */
  foto: string;
  src: string;
  /** Colores del fondo de la tarjeta. */
  c1: string;
  c2: string;
  /** Cuánto crece el DJ al salir (1 = nada). */
  pop?: number;
  /** Sube el retrato (en % de su alto) cuando el busto queda muy bajo en la tarjeta. */
  sube?: number;
};

const DANIEL_ID = '8570ba10-5e38-4a4a-a934-849bbe30924b';
export const ALVANY_ID = 'f131e147-b001-47d6-b2ca-7ad28badac20';
export const MARCOS_ID = '1440f39d-bd72-46b8-8761-2b3b192a5875';

export const JONNY_ID = 'f6ca257b-237b-4ad9-91bd-11dae9e3283e';

export const RECORTES_3D: Record<string, Recorte> = {
  // Solo se ve en la pantalla de anuncios (EntradaAnuncio): no es Premium ni está de prueba.
  [JONNY_ID]: { foto: '1789581441233', src: `/recortes3d/${JONNY_ID}.webp`, c1: '#9f1239', c2: '#4c1d95', pop: 1.4 },
  // Premium activo.
  [ALVANY_ID]: { foto: 'FCF81BC1-858A-4DC8-86DA-D72F00B0F30B', src: `/recortes3d/${ALVANY_ID}.webp`, c1: '#b45309', c2: '#312e81', pop: 1.5 },
  // Daniel Torrez (Premium; foto de perfil con fondo claro, recorte limpio).
  [DANIEL_ID]: { foto: '1000000602', src: `/recortes3d/${DANIEL_ID}.webp`, c1: '#065f46', c2: '#1e3a8a', pop: 1.4 },
  // Pruebas (no son Premium).
  [GANADOR_CONCURSO_ID]: { foto: '3B464923-C1B1-41AE-87DA-1535B1AF92F3', src: `/recortes3d/${GANADOR_CONCURSO_ID}.webp`, c1: '#5b21b6', c2: '#0f766e', pop: 1.55, sube: 22 },
  [MARCOS_ID]: { foto: 'IMG_8757', src: `/recortes3d/${MARCOS_ID}.webp`, c1: '#1d4ed8', c2: '#7c3aed', pop: 1.7 },
};

/** Los dos de prueba: el ganador del concurso y un DJ del final de la lista con bio y precio. */
export const PRUEBA_FICHA_3D: readonly string[] = [GANADOR_CONCURSO_ID, MARCOS_ID];
/** Hasta cuándo dura la prueba: pasada esta fecha dejan de llevarla solos. */
export const PRUEBA_HASTA = new Date('2026-12-24T23:59:59+01:00');

/**
 * Pantalla de anuncios (EntradaAnuncio): los DJs que elige Daniel salen en 3D sin ser Premium ni
 * depender de la fecha de la prueba. El interruptor general y el "desactivar" del DJ mandan igual.
 */
export function ficha3dAnuncio(userId: string, foto: string | null | undefined, off: boolean | null | undefined): Recorte | null {
  const r = RECORTES_3D[userId];
  return FICHA_3D_ACTIVA && off === false && r && foto?.includes(r.foto) ? r : null;
}

/** Recorte que el propio DJ Premium crea y confirma en su panel (Ficha3dPropia.tsx). */
export type RecortePropio = { url?: string | null; foto?: string | null; off?: boolean | null };

// Colores de fondo para quien se crea su ficha: uno fijo por DJ, repartido por su id.
const PALETAS: Array<[string, string]> = [
  ['#b45309', '#312e81'], ['#5b21b6', '#0f766e'], ['#1d4ed8', '#7c3aed'],
  ['#065f46', '#1e3a8a'], ['#9f1239', '#4c1d95'], ['#0e7490', '#581c87'],
];
export function paletaDe(userId: string): [string, string] {
  let h = 0;
  for (const c of userId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETAS[h % PALETAS.length];
}

export function ficha3dDe(
  userId: string | null | undefined,
  tier: string | null | undefined,
  foto: string | null | undefined,
  ahora: Date = new Date(),
  propio?: RecortePropio | null,
): Recorte | null {
  if (!FICHA_3D_ACTIVA || !userId || !foto) return null;
  // Falla cerrado: solo sale si quien llama sabe expresamente que el DJ NO la desactivó (off === false).
  // Una vista que olvide leer profiles.ficha3d_off no la enciende por error: la deja apagada.
  if (propio?.off !== false) return null;
  const r = RECORTES_3D[userId];
  if (!r) {
    // Sin recorte hecho a mano: vale el que el DJ Premium creó y confirmó con su foto actual.
    if (planDe(tier) !== 'business' || !propio?.url || propio.foto !== foto) return null;
    const [c1, c2] = paletaDe(userId);
    return { foto, src: propio.url, c1, c2, pop: 1.45 };
  }
  if (!foto.includes(r.foto)) return null;
  if (planDe(tier) === 'business') return r;
  if (PRUEBA_FICHA_3D.includes(userId) && ahora <= PRUEBA_HASTA) return r;
  return null;
}
