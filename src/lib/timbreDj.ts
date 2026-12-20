// Timbre del panel admin (20 dic 2026): un «din-don» suave cuando un visitante empieza a pedir
// un DJ. No suena por cada visita (con un anuncio activo serían cientos al día), solo cuando
// toca «¿Qué celebras?», abre el formulario de DJ o empieza a rellenarlo.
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

export function sonarTimbre() {
  const ctx = prepararAudio();
  if (!ctx) return;
  [[988, 0], [740, 0.24]].forEach(([hz, cuando]) => {
    const t = ctx.currentTime + cuando;
    const osc = ctx.createOscillator(), vol = ctx.createGain();
    osc.type = 'triangle'; // más armónicos que un seno: se oye en el altavoz pequeño del móvil
    osc.frequency.value = hz;
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(0.6, t + 0.02);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 1.2);
  });
}
