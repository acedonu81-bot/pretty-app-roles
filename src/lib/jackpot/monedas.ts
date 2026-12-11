// Monedas con gravedad: salen por la ranura, llenan la bandeja y se desbordan al suelo.
import { BILLETE } from './dibujos';
import { snd } from './sonido';

const r = (a: number, b: number) => a + Math.random() * (b - a);
export type Moneda = { el: HTMLDivElement; x: number; y: number; vx: number; vy: number; fase: number; quieta: boolean; derrama: boolean };

export function lluviaMonedas(c: HTMLElement, m: HTMLElement, cantidad: number) {
  const rc = c.getBoundingClientRect();
  const rel = (sel: string) => { const b = m.querySelector(sel)!.getBoundingClientRect(); return { x: b.left - rc.left, y: b.top - rc.top, w: b.width, h: b.height }; };
  const boca = rel('.boca'), hueco = rel('.hueco');
  const W = c.clientWidth, H = c.clientHeight, COL = 11;
  const suelo: number[] = new Array(Math.ceil(W / COL) + 2).fill(0);
  const bandeja: number[] = new Array(Math.ceil(hueco.w / COL) + 2).fill(0);
  const monedas: Moneda[] = [];
  let lanzadas = 0, ultimoSonido = 0, vivo = true;

  const salida = setInterval(() => {
    for (let k = 0; k < 2 && lanzadas < cantidad; k++, lanzadas++) {
      const el = document.createElement('div');
      el.className = 'moneda';
      el.textContent = '€';
      c.appendChild(el);
      monedas.push({ el, x: boca.x + boca.w / 2 - 11 + r(-10, 10), y: boca.y + 4, vx: r(-2.6, 2.6), vy: r(1, 3.5), fase: r(0, 6), quieta: false, derrama: false });
    }
    if (lanzadas >= cantidad) clearInterval(salida);
  }, 22);

  for (let i = 0; i < 18; i++) {
    const b = document.createElement('div');
    b.className = 'billete';
    b.innerHTML = BILLETE;
    b.style.left = r(0, W - 80) + 'px';
    b.style.top = '-60px';
    c.appendChild(b);
    const rot = r(-200, 200);
    const a = b.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translate(${r(-60, 60)}px, ${H * 0.5}px) rotate(${rot / 2}deg)`, offset: 0.5 }, { transform: `translate(${r(-60, 60)}px, ${H + 80}px) rotate(${rot}deg)` }],
      { duration: r(2600, 4200), delay: r(0, 1600), easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => b.remove();
  }

  const paso = () => {
    if (!vivo) return;
    const t = performance.now();
    let moviendo = lanzadas < cantidad;
    for (const mo of monedas) {
      if (mo.quieta) continue;
      moviendo = true;
      mo.vy += 0.45; mo.x += mo.vx; mo.y += mo.vy;
      if (mo.x < -10 || mo.x > W - 12) { mo.vx *= -0.5; mo.x = Math.max(-10, Math.min(W - 12, mo.x)); }
      const enBandeja = !mo.derrama && mo.x + 11 > hueco.x && mo.x + 11 < hueco.x + hueco.w;
      const mapa = enBandeja ? bandeja : suelo;
      const base = enBandeja ? hueco.y + hueco.h - 14 : H - 14;
      let col = Math.max(0, Math.floor((mo.x + 11 - (enBandeja ? hueco.x : 0)) / COL));
      let fondo = base - (mapa[col] ?? 0);
      if (mo.y + 11 >= fondo && mo.vy > 0) {
        if (enBandeja && mapa[col] > hueco.h - 14) {
          mo.derrama = true;
          mo.vx = (mo.x + 11 < hueco.x + hueco.w / 2 ? -1 : 1) * r(2, 8);
          mo.vy = -r(2, 6);
        } else if (mo.vy > 3.5) {
          mo.vy *= -0.33; mo.vx *= 0.6; mo.y = fondo - 11;
          if (t - ultimoSonido > 40) { snd.moneda(); ultimoSonido = t; }
        } else {
          // rueda hacia el lado más bajo para que se forme un montón y no una torre
          for (let n = 0; n < 12; n++) {
            const izq = col > 0 ? mapa[col - 1] : 1e9, der = col < mapa.length - 1 ? mapa[col + 1] : 1e9;
            if (!(mapa[col] - Math.min(izq, der) > 6)) break;
            const d = izq < der ? -1 : der < izq ? 1 : Math.random() < 0.5 ? -1 : 1;
            col += d; mo.x += d * COL;
          }
          fondo = base - (mapa[col] ?? 0);
          mo.quieta = true; mo.y = fondo - 11;
          mapa[col] += 5;
          if (col > 0) mapa[col - 1] += 2;
          if (col < mapa.length - 1) mapa[col + 1] += 2;
          mo.el.style.transform = `translate(${mo.x}px, ${mo.y + 6}px) scaleY(.42) rotate(${r(-20, 20)}deg)`;
          continue;
        }
      }
      mo.el.style.transform = `translate(${mo.x}px, ${mo.y}px) scaleX(${Math.max(0.15, Math.abs(Math.cos(t / 60 + mo.fase)))})`;
    }
    if (moviendo) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);

  return { monedas, parar: () => { vivo = false; clearInterval(salida); } };
}
