// Sonido de "nueva oferta disponible" en Movimiento reciente (30 nov 2026).
// Suena UNA vez por novedad (solicitud u oferta) que esa persona no había
// visto: se guarda en el navegador la fecha de la última que sonó. Sin
// archivo de audio: dos notas suaves con Web Audio.

const CLAVE = 'xpeak_movimiento_sonado';
const UN_DIA = 86_400_000;

type Novedad = { tipo: string; creado: string };

/** Fecha (ms) de la novedad que debe sonar, o null si no toca. */
export function novedadQueSuena(filas: Novedad[], ultimaSonada: number | null, ahora = Date.now()): number | null {
  const fechas = filas
    .filter(f => f.tipo === 'solicitud' || f.tipo === 'oferta')
    .map(f => new Date(f.creado).getTime())
    .filter(t => Number.isFinite(t));
  if (!fechas.length) return null;
  const nueva = Math.max(...fechas);
  // Primera visita: solo si es de las últimas 24 h (no sonar por algo viejo).
  if (ultimaSonada === null) return ahora - nueva < UN_DIA ? nueva : null;
  return nueva > ultimaSonada ? nueva : null;
}

function tocar(ctx: AudioContext) {
  const t0 = ctx.currentTime;
  // Dos notas (mi y si) con ataque corto y caída suave.
  [[659.25, 0], [987.77, 0.14]].forEach(([freq, delay]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0 + delay);
    gain.gain.exponentialRampToValueAtTime(0.18, t0 + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0 + delay);
    osc.stop(t0 + delay + 0.95);
  });
}

/** Suena si hay una novedad sin oír. Si el navegador bloquea el audio hasta que se toque la página, suena al primer toque. */
export function sonarSiHayNovedad(filas: Novedad[]): void {
  if (typeof window === 'undefined') return;
  let ultima: number | null = null;
  try { const v = localStorage.getItem(CLAVE); ultima = v ? Number(v) : null; } catch { /* modo privado */ }
  const nueva = novedadQueSuena(filas, ultima);
  if (nueva === null) return;
  try { localStorage.setItem(CLAVE, String(nueva)); } catch { /* sin almacenamiento: sonaría otra vez, no pasa nada */ }

  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  try {
    const ctx = new AC();
    if (ctx.state === 'running') { tocar(ctx); return; }
    const alTocar = () => { ctx.resume().then(() => tocar(ctx)).catch(() => {}); };
    window.addEventListener('pointerdown', alTocar, { once: true });
  } catch { /* sin audio, no pasa nada */ }
}
