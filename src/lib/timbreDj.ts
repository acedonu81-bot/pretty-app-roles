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

/**
 * Con XPEAK abierto en dos pestañas, las dos miran: se apunta aquí qué visitas ya han avisado para
 * que solo lo haga una (1 ene 2027). Devuelve las que nadie había cogido todavía.
 */
export function cogerAvisos(tipo: 'voz' | 'texto', visitas: string[]): string[] {
  const clave = `xpeak_timbre_${tipo}`;
  try {
    const ya: string[] = JSON.parse(localStorage.getItem(clave) ?? '[]');
    const libres = [...new Set(visitas)].filter(v => !ya.includes(v));
    if (libres.length) localStorage.setItem(clave, JSON.stringify([...ya, ...libres].slice(-100)));
    return libres;
  } catch { return visitas; }
}
export function soltarVoz(visitas: string[]) {
  const clave = 'xpeak_timbre_voz';
  try {
    const quedan = (JSON.parse(localStorage.getItem(clave) ?? '[]') as string[]).filter(v => !visitas.includes(v));
    if (quedan.length) localStorage.setItem(clave, JSON.stringify(quedan)); else localStorage.removeItem(clave);
  } catch { /* sin almacenamiento */ }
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
/** Devuelve si ha sonado: una pestaña donde nadie ha tocado nada no tiene permiso para sonar. */
export async function sonarTimbre(): Promise<boolean> {
  const ctx = prepararAudio();
  if (!ctx) return false;
  if (sonando) return true; // sin pisarse si se pulsa «Probar» varias veces
  sonando = true;
  try {
    const voz = await cargarVoz(ctx);
    // Sin gesto previo, resume() no termina nunca: se espera medio segundo y se deja estar.
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 500))]);
    if ((ctx.state as string) !== 'running') { sonando = false; return false; }
    const fuente = ctx.createBufferSource();
    fuente.buffer = voz;
    fuente.onended = () => { sonando = false; };
    fuente.connect(ctx.destination);
    fuente.start();
    return true;
  } catch { sonando = false; return false; /* sin voz: queda el aviso escrito */ }
}
