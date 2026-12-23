// Sonidos sintetizados, sin archivos. Solo suenan tras tirar de la palanca,
// que es cuando el navegador deja crear audio.
let ac: AudioContext | null = null;
const r = (a: number, b: number) => a + Math.random() * (b - a);

export function activarSonido() {
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
  } catch { /* sin audio la máquina funciona igual */ }
}

function tono(f: number, dur: number, tipo: OscillatorType = 'sine', vol = 0.15, cuando = 0, fFin?: number) {
  if (!ac) return;
  const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const snd = {
  tic: () => tono(1500, 0.025, 'square', 0.035),
  clonk: () => { tono(170, 0.2, 'sine', 0.4, 0, 55); tono(900, 0.04, 'square', 0.05); },
  palanca: () => { tono(260, 0.3, 'sawtooth', 0.07, 0, 70); tono(120, 0.15, 'square', 0.08, 0.28, 60); },
  trombon: () => { [[311, 0.32], [294, 0.32], [277, 0.32], [262, 0.9]].reduce((t, [f, d]) => { tono(f, d, 'sawtooth', 0.09, t, f * 0.97); return t + d + 0.02; }, 0); },
  premio: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tono(f, 0.3, 'triangle', 0.18, i * 0.085)),
  moneda: () => { const f = r(2300, 3500); tono(f, 0.12, 'sine', 0.05); tono(f * 1.5, 0.07, 'sine', 0.025); },
  kaching: () => { tono(2600, 0.12, 'square', 0.06); tono(3300, 0.6, 'sine', 0.14, 0.07); tono(4400, 0.5, 'sine', 0.07, 0.09); },
};
