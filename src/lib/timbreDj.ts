// Timbre del panel admin (20 dic 2026): Xpeaky dice «Cuidadín, cuidadín, que viene una
// solicitudín» (31 dic, voz de ElevenLabs) cuando un visitante empieza una solicitud de cualquier
// oficio (hasta el 31 dic, solo DJ). No suena por cada visita, solo cuando toca «¿Qué celebras?»,
// abre el formulario o empieza a rellenarlo.
const CLAVE = 'xpeak_timbre_dj';
export const EVENTO_TIMBRE = 'xpeak:timbre-dj';

export const timbreActivo = (): boolean => {
  try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; }
};

export function ponerTimbre(activo: boolean) {
  try { localStorage.setItem(CLAVE, activo ? 'si' : 'no'); } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new Event(EVENTO_TIMBRE));
}

/** «abre incrustado» no cuenta: en /pedir sale solo con entrar; ahí suena al tocar el primer campo. */
export const empiezaSolicitud = (detalle: string | null): boolean =>
  /^(anuncio celebra=|solicitud empieza |formulario (abre (?!incrustado)|campo=|servicio elegido=))/.test(detalle ?? '');

/** Oficio que pide, si ya se sabe. */
export function oficioPedido(detalle: string | null): string | null {
  const oficio = /^(?:formulario|solicitud empieza) .*?(?:servicio=|servicio elegido=)(.+?)(?: ads=\w+)?$/.exec(detalle ?? '')?.[1];
  return oficio && oficio !== 'ninguno' && oficio !== 'Presupuesto' ? oficio : null; // «Presupuesto» = rol sin nombre propio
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
