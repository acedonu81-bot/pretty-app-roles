// La tragaperras que ven los admin cuando entra un cobro (11 dic 2026, opción C).
// DOM a pelo y cargada con import(): solo la descarga quien tiene un premio.
import type { Premio } from '@/lib/avisosAdmin';
import { SIM } from './dibujos';
import { activarSonido, snd } from './sonido';
import { lluviaMonedas } from './monedas';
import './jackpot.css';

type Opciones = {
  /** Se llama una vez: al tirar de la palanca o al cerrar con la X. */
  alTirar?: () => void;
  /** A dónde vuelan las monedas al pulsar Cobrar. */
  destino?: () => Element | null;
};

const CH = 80, VENT = 150, N = 26, META = 22;
const ty = (i: number) => -(i * CH) + (VENT - CH) / 2;
const euros = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const r = (a: number, b: number) => a + Math.random() * (b - a);

function tira(final: string, siguiente?: string) {
  const otros = ['cereza', 'siete', 'bar', 'campana', 'euro'];
  const a = Array.from({ length: N }, () => otros[Math.floor(Math.random() * otros.length)]);
  a[6] = 'x'; a[13] = 'x';
  a[META] = final;
  if (siguiente) a[META + 1] = siguiente;
  return a;
}

function plantilla() {
  const bombillas = '<i class="bombilla"></i>'.repeat(13);
  const reels = [tira('x'), tira('x'), tira('cereza', 'x')];
  return `
    <button type="button" class="cerrar" aria-label="Cerrar">×</button>
    <div class="escala"><div class="maquina" role="button" tabindex="0" aria-label="Tirar de la palanca">
      <div class="marquesina"><div class="bombillas arriba">${bombillas}</div>
        <div class="rotulo-m"><span class="txt">XPEAK</span><span class="sub">NUEVO COBRO</span></div>
        <div class="bombillas abajo">${bombillas}</div></div>
      <div class="cuerpo">
        <div class="ventana">${reels.map(a => `<div class="rodillo"><div class="tira" style="transform:translateY(${ty(2)}px)">${a.map(s => `<div class="celda">${SIM[s]}</div>`).join('')}</div></div>`).join('')}
          <div class="cristal"></div><div class="linea"></div></div>
        <div class="led">TIRA, JEFE</div>
        <div class="placa">ALGUIEN HA PAGADO. A VER CUÁNTO.</div>
        <div class="boca"></div>
        <div class="palanca"><div class="soporte"></div><div class="palo"></div><div class="bola invita"></div><div class="pivote"></div><div class="pista">¡Tira!</div></div>
      </div>
      <div class="bandeja"><div class="hueco"></div></div>
      <div class="acciones"><button type="button" class="oro">Cobrar</button><button type="button" class="sec">Otra vez</button></div>
    </div></div>`;
}

export function abrirJackpot(premio: Premio, opciones: Opciones = {}): () => void {
  const c = document.createElement('div');
  c.className = 'xpk-jackpot';
  c.innerHTML = plantilla();
  document.body.appendChild(c);

  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => c.querySelector<T>(sel)!;
  const m = $('.maquina'), led = $('.led'), placa = $('.placa');

  // En móvil la máquina con su palanca no cabe a tamaño real.
  const escala = Math.min(1, window.innerWidth / 440, window.innerHeight / 640) || 1;
  $('.escala').style.transform = `scale(${escala})`;

  let abierta = true;
  const relojes: ReturnType<typeof setTimeout>[] = [];
  const espera = (ms: number) => new Promise<void>(res => { relojes.push(setTimeout(res, ms)); });
  const cada = (fn: () => void, ms: number) => { const id = setInterval(fn, ms); relojes.push(id); return id; };

  let avisado = false;
  const avisar = () => { if (!avisado) { avisado = true; opciones.alTirar?.(); } };

  // Bombillas que corren
  const bombillas = [...c.querySelectorAll('.bombilla')];
  let paso = 0, velocidad = 160;
  const luces = () => {
    if (!abierta) return;
    paso++;
    bombillas.forEach((b, i) => b.classList.toggle('on', (i + paso) % 3 === 0 || (m.classList.contains('premio') && paso % 2 === 0)));
    relojes.push(setTimeout(luces, velocidad));
  };
  luces();

  let lluvia: ReturnType<typeof lluviaMonedas> | null = null;
  const teclado = (e: KeyboardEvent) => { if (e.key === 'Escape') { avisar(); cerrar(); } };
  function cerrar() {
    abierta = false;
    relojes.forEach(clearTimeout);
    lluvia?.parar();
    window.removeEventListener('keydown', teclado);
    c.remove();
  }
  window.addEventListener('keydown', teclado);
  $('.cerrar').onclick = () => { avisar(); cerrar(); };

  requestAnimationFrame(() => c.classList.add('oscura'));
  m.animate([{ transform: 'translateY(-900px) rotate(-8deg)' }, { transform: 'translateY(18px) rotate(2deg)', offset: 0.7 }, { transform: 'translateY(-6px)', offset: 0.85 }, { transform: 'translateY(0)' }],
    { duration: 900, easing: 'cubic-bezier(.3,.8,.4,1)' });

  let tirada = false;
  async function jugar() {
    if (tirada) return;
    tirada = true;
    avisar();
    activarSonido();
    m.style.cursor = 'default';
    $('.pista').remove();
    const bola = $('.bola');
    bola.classList.remove('invita');
    snd.palanca();
    $('.palo').animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-.8)', offset: 0.45 }, { transform: 'scaleY(1)' }], { duration: 900, easing: 'ease-in-out' });
    bola.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(212px) scale(1.18)', offset: 0.45 }, { transform: 'translateY(0) scale(1)' }], { duration: 900, easing: 'ease-in-out' });
    await espera(380);

    const frases = ['VAMOS VAMOS', 'QUE SALGA', 'MADRE MÍA'];
    let fi = 0;
    led.textContent = frases[0];
    const rotLed = cada(() => { led.textContent = frases[++fi % frases.length]; }, 600);
    const reels = [...c.querySelectorAll<HTMLElement>('.rodillo')];
    const tic = cada(snd.tic, 70);
    const duraciones = [1500, 2100, 3100];
    const giros = reels.map((rd, i) => {
      rd.classList.add('gira');
      relojes.push(setTimeout(() => rd.classList.remove('gira'), duraciones[i] - 350));
      const a = rd.querySelector('.tira')!.animate(
        [{ transform: `translateY(${ty(2)}px)` }, { transform: `translateY(${ty(META) - 14}px)`, offset: 0.9 }, { transform: `translateY(${ty(META)}px)` }],
        { duration: duraciones[i], easing: i === 2 ? 'cubic-bezier(.15,.65,.25,1)' : 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      return a.finished.then(snd.clonk);
    });
    await giros[1];
    clearInterval(rotLed);
    led.textContent = 'UNO MÁS...';
    await giros[2];
    clearInterval(tic);
    if (!abierta) return;

    // El "casi": sale una cereza
    led.textContent = 'VAYA...';
    placa.textContent = 'UNA CEREZA. QUÉ DECEPCIÓN.';
    snd.trombon();
    await espera(1900);
    led.textContent = '¡ES BROMA!';
    await reels[2].querySelector('.tira')!.animate(
      [{ transform: `translateY(${ty(META)}px)` }, { transform: `translateY(${ty(META + 1) - 8}px)`, offset: 0.7 }, { transform: `translateY(${ty(META + 1)}px)` }],
      { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished;
    if (!abierta) return;
    snd.clonk();

    // JACKPOT
    m.classList.add('premio');
    velocidad = 70;
    $('.txt').textContent = 'JACKPOT';
    $('.sub').textContent = premio.plan.toUpperCase();
    reels.forEach((rd, i) => rd.querySelectorAll('.celda')[i === 2 ? META + 1 : META].classList.add('gana'));
    snd.premio();
    c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-4px,-3px)' }, { transform: 'translate(4px,3px)' }, { transform: 'translate(0,0)' }],
      { duration: 120, iterations: 7 });
    m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 300, iterations: 3 });
    lluvia = lluviaMonedas(c, m, 150);

    // Marcador que sube
    led.classList.add('verde');
    const t0 = performance.now(), D = 2600;
    let ultimoTic = 0;
    await new Promise<void>(res => {
      const sube = () => {
        if (!abierta) return;
        const t = performance.now(), p = Math.min(1, (t - t0) / D);
        led.textContent = euros(premio.importe * (1 - Math.pow(1 - p, 3)));
        if (t - ultimoTic > 55 && p < 1) { snd.tic(); ultimoTic = t; }
        if (p < 1) requestAnimationFrame(sube); else res();
      };
      sube();
    });
    snd.kaching();
    // El nombre lo escribe cada usuario: siempre como texto.
    placa.replaceChildren(premio.plan.toUpperCase(), document.createElement('br'), premio.quien.toUpperCase());
    const finales = [euros(premio.importe), 'HOY INVITAS TÚ', euros(premio.importe), 'A POR OTRA'];
    let k = 0;
    const alterna = cada(() => { led.textContent = finales[++k % finales.length]; }, 1500);

    const acciones = $('.acciones');
    acciones.classList.add('ver');
    $('.acciones .sec').onclick = () => { cerrar(); abrirJackpot(premio, opciones); };
    $('.acciones .oro').onclick = async () => {
      clearInterval(alterna);
      acciones.classList.remove('ver');
      const monedas = lluvia?.monedas ?? [];
      lluvia?.parar();
      const meta = opciones.destino?.()?.getBoundingClientRect();
      const fx = meta ? meta.left + 6 : window.innerWidth - 60, fy = meta ? meta.top + 2 : 20;
      c.querySelectorAll('.billete').forEach(b => b.remove());
      monedas.forEach((mo, i) => {
        const a = mo.el.animate([{ transform: `translate(${mo.x}px, ${mo.y}px) scale(1)` }, { transform: `translate(${(mo.x + fx) / 2 + r(-80, 80)}px, ${Math.min(mo.y, fy) - r(40, 140)}px) scale(1.1)`, offset: 0.5 }, { transform: `translate(${fx}px, ${fy}px) scale(.4)` }],
          { duration: 700, delay: i * 6, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = () => { mo.el.remove(); if (i % 6 === 0) snd.moneda(); };
      });
      m.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(900px) rotate(6deg)' }], { duration: 700, delay: 200, easing: 'ease-in', fill: 'forwards' });
      c.classList.remove('oscura');
      await espera(monedas.length * 6 + 750);
      snd.kaching();
      opciones.destino?.()?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.8) rotate(-10deg)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      cerrar();
    };
  }
  m.addEventListener('click', () => void jugar());
  m.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === m) void jugar(); });

  return cerrar;
}
