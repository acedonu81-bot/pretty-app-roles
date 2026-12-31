// Timbre del panel admin (20 dic 2026): Xpeaky dice «Cuidadín, cuidadín, que viene una
// solicitudín» (31 dic, voz de ElevenLabs) cuando un visitante empieza a pedir un DJ. No suena por cada visita (con un anuncio
// activo serían cientos al día), solo cuando toca «¿Qué celebras?», abre el formulario de DJ o
// empieza a rellenarlo.
const CLAVE = 'xpeak_timbre_dj';
export const EVENTO_TIMBRE = 'xpeak:timbre-dj';

export const timbreActivo = (): boolean => {
  try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; }
};

export function ponerTimbre(activo: boolean) {
  try { localStorage.setItem(CLAVE, activo ? 'si' : 'no'); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new Event(EVENTO_TIMBRE));
}

export function vaAPedirDj(e: { path: string | null; detalle: string | null }): boolean {
  const d = e.detalle ?? '';
  if (/^formulario (abre |servicio elegido=)?.*(servicio=|elegido=)DJ\b/.test(d)) return true;
  return !!e.path?.includes('contratar-dj') && /^(anuncio celebra=|formulario abre|formulario campo=)/.test(d);
}

let audio: AudioContext | null = null;
/** El navegador solo deja sonar si el audio se abre tras un gesto del usuario. */
export function prepararAudio(): AudioContext | null {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch { /* sin audio */ }
  return audio;
}

const VOZ = '/sounds/admin/cuidadin.mp3';
let voz: Promise<AudioBuffer> | null = null;
/** Baja la frase una sola vez; si falla la red, se vuelve a intentar en el siguiente aviso. */
function cargarVoz(ctx: AudioContext): Promise<AudioBuffer> {
  voz ??= fetch(VOZ)
    .then(r => { if (!r.ok) throw new Error(`voz ${r.status}`); return r.arrayBuffer(); })
    .then(b => ctx.decodeAudioData(b))
    .catch(e => { voz = null; throw e; });
  return voz;
}

let sonando = false;
export async function sonarTimbre(): Promise<void> {
  const ctx = prepararAudio();
  if (!ctx || sonando) return; // sin pisarse si se pulsa «Probar» varias veces
  sonando = true;
  try {
    const fuente = ctx.createBufferSource();
    fuente.buffer = await cargarVoz(ctx);
    fuente.onended = () => { sonando = false; };
    fuente.connect(ctx.destination);
    fuente.start();
  } catch { sonando = false; /* sin voz: queda el aviso escrito */ }
}
