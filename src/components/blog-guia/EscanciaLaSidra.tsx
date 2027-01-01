import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** El pico de la botella y el borde del vaso, en % de la foto. */
const PICO = { x: 60, y: 5.5 }, VASO = { x: 64.3, y: 87, medio: 2.3 }, CULIN = 2.6;

/** Una foto real de un escanciador: mantienes pulsado para inclinar la botella y el chorro tiene que dar en el vaso. */
export default function EscanciaLaSidra({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar } = useMezcla(articulo, 'escancia_sidra');
  const [cae, setCae] = useState<number | null>(null);
  const [dentro, setDentro] = useState(0);
  const [fuera, setFuera] = useState(0);
  const [fin, setFin] = useState(false);
  const s = useRef({ x: 56, v: 0, aprieta: false, va: false, dentro: 0, fuera: 0 });
  const reloj = useRef<ReturnType<typeof setInterval>>();
  useEffect(() => () => clearInterval(reloj.current), []);

  const arranca = async () => {
    s.current = { x: 55, v: 0, aprieta: true, va: true, dentro: 0, fuera: 0 }; setDentro(0); setFuera(0); setFin(false);
    void poner([{ id: 'chorro', src: '/sounds/guias/sidra-chorro.mp3', volumen: .6 }]);
    let antes = performance.now(); const t0 = antes;
    clearInterval(reloj.current);
    reloj.current = setInterval(() => {
      const ahora = performance.now(), d = Math.min(.06, (ahora - antes) / 1000), q = s.current; antes = ahora;
      q.v += ((q.aprieta ? 17 : -15) + 5 * Math.sin((ahora - t0) / 700) - q.v * 1.6) * d;
      q.x = Math.max(53, Math.min(76, q.x + q.v * d));
      if (q.x === 53 || q.x === 76) q.v = 0;
      const da = Math.abs(q.x - VASO.x) <= VASO.medio;
      if (da) q.dentro += d; else q.fuera += d;
      volumen('chorro', da ? 1 : .35);
      setCae(q.x); setDentro(q.dentro); setFuera(q.fuera);
      if (q.dentro >= CULIN || q.fuera > 25) { clearInterval(reloj.current); q.va = false; setCae(null); setFin(true); callar(); }
    }, 30);
  };
  const aprieta = () => { if (!s.current.va) void arranca(); else s.current.aprieta = true; };
  const suelta = () => { s.current.aprieta = false; };
  const pierde = Math.round(100 * fuera / (fuera + dentro || 1)), botellas = Math.ceil(100 * 2 / 6 / Math.max(.15, 1 - pierde / 100));
  const da = cae !== null && Math.abs(cae - VASO.x) <= VASO.medio;
  const dice = fin ? (pierde < 30 ? [`Al suelo, el ${pierde} %`, 'Muy bien. En una sidrería te dejaban repetir.'] : pierde < 60 ? [`Al suelo, el ${pierde} %`, 'Normal el primer día. Por eso hay serrín.'] : [`Al suelo, el ${pierde} %`, 'Has regado la sidrería. Él ni te ha mirado: escancian así, sin mirar.'])
    : cae === null ? ['Un culín', 'Mantén pulsado y el chorro se va a la derecha. Suelta y vuelve.'] : da ? ['Dentro', 'Ahí. Toquecitos cortos.'] : cae < VASO.x ? ['Corto', 'Pulsa un poco.'] : ['Te pasas', 'Suelta.'];
  return (
    <MarcoLibre zona={zona} color="#3F4A1E" titulo="Escancia un culín" pegada
      figura={
        <div className="relative mx-auto overflow-hidden w-full max-w-[21rem] sm:max-w-[36rem] lg:max-w-none" style={{ aspectRatio: '1100 / 1115', overflow: 'hidden' }}>
          <img src="/images/blog/guias/camgij-sidra.jpg" alt="Un escanciador con la botella en alto y el vaso abajo, en una sidrería" className="absolute inset-0 w-full h-full object-cover" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
            {cae !== null && <>
              <path d={`M${PICO.x} ${PICO.y} Q ${cae} ${PICO.y + 8} ${cae} ${da ? VASO.y : 99}`} fill="none" stroke="#F5DF7A" strokeWidth=".9" strokeLinecap="round" />
              {da ? <path d={`M${cae - 1.6} ${VASO.y - 1} l1.6 1.6 l1.6 -1.6`} fill="none" stroke="#FFF7CF" strokeWidth=".7" /> : <ellipse cx={cae} cy="99" rx="5" ry="1" fill="#F5DF7A" opacity=".8" />}
            </>}
          </svg>
          <div data-cae={cae?.toFixed(1) ?? ''} className="absolute inset-x-0 bottom-0 h-4" style={{ background: 'rgba(255,255,255,.6)' }}><div className="h-full" style={{ width: `${Math.min(100, dentro / CULIN * 100)}%`, background: '#FFD84D' }} /></div>
        </div>}
      creditos={<>Seis culines por botella y el golpe en el borde del vaso, según {enlace('https://www.turismoasturias.es/blog/-/blogs/vocabulario-y-liturgia-de-la-sidra', 'Turismo Asturias')}. Foto: {enlace('https://commons.wikimedia.org/wiki/File:Escanciar.jpg', 'ECR')} (dominio público), en Wikimedia Commons; el chorro es un dibujo. Sonido de {enlace('https://freesound.org/s/202925/', 'ahjteam')} (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">El chorro tiene que dar en el borde del vaso. Llena la barra amarilla y tira lo menos posible.</p>
      <button type="button" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); aprieta(); }} onPointerUp={suelta} onPointerCancel={suelta} onContextMenu={e => e.preventDefault()}
        onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) aprieta(); } }} onKeyUp={suelta} onBlur={suelta}
        className="w-full flex items-center justify-center gap-3 py-7 mt-4 text-2xl sm:text-3xl font-black select-none touch-none" style={{ background: '#FFD84D', color: '#161412' }}>{fin ? <><RotateCcw aria-hidden /> Otro culín</> : 'Mantén para inclinar'}</button>
      <div aria-live="polite" className="min-h-[8.5rem] mt-4">
        <p className="text-4xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
        {fin && <p className="text-lg leading-snug mt-2">Para dos culines por cabeza y cien invitados, a tu ritmo harían falta {botellas} botellas.</p>}
      </div>
    </MarcoLibre>
  );
}
