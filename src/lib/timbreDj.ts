// Timbre del panel admin (20 dic 2026): suena «Premio» (30 dic: fuerte y alegre, notas que suben
// y monedas) cuando un visitante empieza a pedir un DJ. No suena por cada visita (con un anuncio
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

/** Limitador: junta las notas y las lleva casi al tope sin que se rompan. */
function salidaFuerte(ctx: AudioContext): AudioNode {
  const entra = ctx.createGain(), graves = ctx.createBiquadFilter(), realce = ctx.createBiquadFilter(), tope = ctx.createWaveShaper();
  entra.gain.value = 1.1;
  graves.type = 'highpass'; graves.frequency.value = 350; // el altavoz del móvil no los da
  realce.type = 'peaking'; realce.frequency.value = 2600; realce.Q.value = 0.8; realce.gain.value = 6;
  tope.curve = Float32Array.from({ length: 2049 }, (_, i) => 0.9 * Math.tanh((i / 1024 - 1) * 3));
  tope.oversample = '4x';
  entra.connect(graves).connect(realce).connect(tope).connect(ctx.destination);
  return entra;
}

let sonandoHasta = 0;
export function sonarTimbre() {
  const ctx = prepararAudio();
  if (!ctx || ctx.currentTime < sonandoHasta) return; // sin pisarse si se pulsa «Probar» varias veces
  const t0 = ctx.currentTime + 0.05, sale = salidaFuerte(ctx);
  sonandoHasta = t0 + 2.2;
  const nota = (tipo: OscillatorType, hz: number, cuando: number, dura: number, fuerza: number, cae: number) => {
    const t = t0 + cuando, osc = ctx.createOscillator(), vol = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = hz;
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.linearRampToValueAtTime(fuerza, t + 0.008);
    vol.gain.exponentialRampToValueAtTime(fuerza * cae, t + dura - 0.02);
    vol.gain.linearRampToValueAtTime(0.0001, t + dura);
    osc.connect(vol).connect(sale);
    osc.start(t);
    osc.stop(t + dura + 0.02);
  };
  [523, 659, 784, 1047, 1319, 1568, 2093].forEach((hz, i) => {
    nota('square', hz, i * 0.075, 0.1, 0.4, 0.6);
    nota('triangle', hz * 2, i * 0.075, 0.1, 0.3, 0.5);
  });
  [1047, 1319, 1568].forEach(hz => nota('square', hz, 0.55, 1.5, 0.2, 0.4));
  [2093, 2637, 3136, 2637, 3520, 3136, 2637, 3136, 4186, 3136, 3520, 4186].forEach((hz, i) => {
    nota('triangle', hz, 0.6 + i * 0.115, 0.22, 0.6, 0.1);
    nota('sine', hz * 1.5, 0.64 + i * 0.115, 0.2, 0.3, 0.1);
  });
}
