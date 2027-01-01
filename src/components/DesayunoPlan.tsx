import { useEffect, useRef } from 'react';
import { track } from '@/lib/track';
import { subscriptionPlans } from '@/lib/subscriptions';
import { crearEscena, DURACION, PARADA } from '@/lib/desayunoEscena';
import './DesayunoPlan.css';

// «Cuestan lo mismo»: un desayuno, 10 minutos; XPEAK, un mes (idea de Daniel, 31 dic 2026).
// Dice «contestas», no «consigues»: el plan deja responder a clientes, no asegura trabajo.
const PRECIO = `${subscriptionPlans.find(p => p.id === 'starter')!.monthlyPrice.toLocaleString('es-ES', { minimumFractionDigits: 2 })} €`;

const Foto = ({ n, w, h }: { n: string; w: number; h: number }) => (
  <img data-n={n} src={`/desayuno/${n}.webp`} alt="" loading="lazy" style={{ width: w, height: h, maxWidth: 'none' }} />
);
const Ojos = ({ n }: { n: string }) => (
  <div data-n={n}><div className="ojo"><i /></div><div className="ojo" style={{ left: 19 }}><i /></div></div>
);

const DesayunoPlan = ({ sitio }: { sitio: 'ciudad' | 'lateral' | 'para_djs' }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const repetir = useRef<() => void>(() => {});

  useEffect(() => {
    const el = ref.current;
    const esc = el?.querySelector<HTMLElement>('.esc');
    if (!el || !esc || typeof IntersectionObserver === 'undefined') return;
    const talla = () => { esc.style.transform = `scale(${el.clientWidth / 308})`; };
    talla();
    const ro = new ResizeObserver(talla);
    ro.observe(el);

    const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let pinta: ReturnType<typeof crearEscena> = null;
    let raf = 0, t = 0, antes = 0, vueltas = 0, acabada = false;
    const paso = (ahora: number) => {
      t += Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      // Dos vueltas y se queda quieta, para no distraer del formulario.
      if (vueltas >= 1 && t >= PARADA) { pinta?.(PARADA); acabada = true; raf = 0; return; }
      if (t >= DURACION) { t = 0; vueltas++; }
      pinta?.(t);
      raf = requestAnimationFrame(paso);
    };
    const arranca = () => { if (!raf && !acabada) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
    const para = () => { cancelAnimationFrame(raf); raf = 0; };

    // En el móvil la del lateral está oculta: nunca se cruza y no se descarga ni se dibuja.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { para(); return; }
      if (!pinta) {
        pinta = crearEscena(el, '/desayuno/pan.webp');
        pinta?.(quieto ? PARADA : 0);
        track('auth_desayuno_visto', { sitio });
      }
      if (!quieto) arranca();
    }, { threshold: 0.35 });
    io.observe(el);
    repetir.current = () => { if (quieto) return; t = 0; vueltas = 1; acabada = false; arranca(); };
    return () => { para(); io.disconnect(); ro.disconnect(); };
  }, [sitio]);

  return (
    <button ref={ref} type="button" className="dsy" onClick={() => repetir.current()}
      aria-label={`Un desayuno cuesta ${PRECIO} y dura 10 minutos. XPEAK cuesta ${PRECIO} y dura un mes. Repetir la animación`}>
      <div className="esc" aria-hidden="true">
        <div className="tit">Cuestan lo mismo</div>
        <div className="lado izq">
          <div className="suelo" />
          <div className="que">Un desayuno</div><div className="eur">{PRECIO}</div>
          <div className="som" data-n="s2" style={{ width: 128 }} />
          <Foto n="plato" w={136} h={45} />
          <canvas data-n="pan" width={276} height={255} style={{ width: 92, height: 85 }} />
          <Ojos n="o2" />
          <div data-n="tz"><Foto n="taza" w={70} h={50} /><Foto n="taza0" w={70} h={50} /></div>
          <div data-n="zm"><Foto n="zumo" w={47} h={70} /><Foto n="zumo0" w={47} h={70} /></div>
          <Ojos n="o1" /><Ojos n="o3" />
          <Foto n="sobras" w={108} h={75} />
          <Foto n="cascos" w={100} h={56} />
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="mig" data-n={`m${i}`} />)}
          <div className="dura" data-n="d1">10 minutos</div>
        </div>
        <div className="lado der">
          <div className="que">XPEAK</div><div className="eur">{PRECIO}</div>
          <div className="tel" data-n="tel">
            <div className="pan" />
            <div className="bur b1" data-n="b1">Busco DJ para el sábado</div>
            <div className="bur b2" data-n="b2">Estoy libre</div>
          </div>
          <div className="suelo" /><div className="dura" data-n="d2">1 mes</div>
        </div>
        <div className="igual" data-n="ig"><i /><i /></div>
      </div>
    </button>
  );
};

export default DesayunoPlan;
