import { useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

const INVITADOS = [60, 100, 150];
const PLATOS = 3;      // por viaje y camarero
const VIAJE = 1.5;     // minutos entre salir de cocina y volver
const minutos = (inv: number, cam: number) => Math.ceil(inv / (cam * PLATOS)) * VIAJE;
const mmss = (m: number) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

/** Eliges invitados y camareros, sale el plato y ves cuánto tarda en comer la última mesa. Medio segundo es un viaje. */
export default function LaUltimaMesa({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'ultima_mesa');
  const [inv, setInv] = useState(100);
  const [cam, setCam] = useState(4);
  const [viaje, setViaje] = useState<number | null>(null);
  const reloj = useRef<number>();
  const viajes = Math.ceil(inv / (cam * PLATOS));
  const servidos = viaje === null ? 0 : Math.min(inv, viaje * cam * PLATOS);
  const fin = viaje !== null && viaje >= viajes;
  const total = minutos(inv, cam);

  useEffect(() => () => window.clearInterval(reloj.current), []);
  const cambia = (i: number, c: number) => { window.clearInterval(reloj.current); setInv(i); setCam(c); setViaje(null); };
  const sale = () => {
    window.clearInterval(reloj.current); setViaje(0);
    void sonar('/sounds/guias/platos.mp3', { bucle: true });
    let v = 0;
    reloj.current = window.setInterval(() => { v += 1; setViaje(v); if (v >= viajes) { window.clearInterval(reloj.current); callar(); } }, 500);
  };
  const veredicto = total <= 6 ? 'Todos empiezan a la vez, y el plato llega caliente.' : total <= 10 ? 'Pasable. La primera mesa ya ha terminado cuando la última empieza.' : 'La última mesa come frío. Y es donde has sentado a tus amigos del instituto.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#713F12', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative overflow-hidden flex items-center justify-center p-4 sm:p-10 min-h-[15rem]">
          <img src="/images/blog/guias/local-4.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0" style={{ background: 'rgba(70,38,8,.72)' }} />
          <div className="relative flex flex-wrap justify-center gap-2.5 sm:gap-5 max-w-xl" role="img" aria-label={`${servidos} de ${inv} platos servidos`}>{Array.from({ length: inv / 10 }, (_, m) => {
            const hay = Math.max(0, Math.min(10, servidos - m * 10));
            return (
              <svg key={m} viewBox="0 0 100 100" className="w-14 sm:w-24">
                <circle cx="50" cy="50" r="46" fill={hay === 10 ? '#FFD84D' : '#FFFDF7'} className="motion-safe:transition-colors" />
                {Array.from({ length: 10 }, (_, p) => { const a = (p / 10) * Math.PI * 2; return <circle key={p} cx={50 + Math.cos(a) * 32} cy={50 + Math.sin(a) * 32} r="7.5" fill={p < hay ? '#B45309' : '#fff'} stroke="#A8A29E" strokeWidth="2" />; })}
              </svg>);
          })}</div>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿Cuándo come la última mesa?</h2>
          <div className="flex mt-5" role="group" aria-label="Invitados">{INVITADOS.map(n => (
            <button key={n} type="button" aria-pressed={inv === n} onClick={() => cambia(n, cam)} className="flex-1 py-3 text-base sm:text-lg font-black" style={{ background: inv === n ? '#FFD84D' : 'rgba(255,255,255,.16)', color: inv === n ? '#161412' : '#fff' }}>{n}<span className="hidden sm:inline"> invitados</span></button>))}</div>
          <label className="block mt-4 text-lg font-bold">{cam} camareros en sala, uno para {Math.round(inv / cam)} invitados
            <input type="range" min={3} max={16} value={cam} onChange={e => cambia(inv, Number(e.target.value))} aria-valuetext={`${cam} camareros`} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <p className="text-6xl sm:text-8xl font-black tabular-nums mt-2" style={{ color: '#FFD84D' }}>{mmss(viaje === null ? 0 : Math.min(viaje, viajes) * VIAJE)}</p>
          <p className="text-lg sm:text-xl font-bold leading-snug min-h-[4.5rem]" aria-live="polite">{fin ? veredicto : viaje === null ? 'Minutos desde que sale el primer plato hasta que se sirve el último.' : `${servidos} platos de ${inv}`}</p>
          <div><button type="button" onClick={sale} className="mt-2 px-8 py-4 text-xl font-black" style={{ background: '#fff', color: '#161412' }}>{fin ? 'Otra vez' : 'Que salga el plato'}</button></div>
          <p className="text-xs leading-relaxed mt-6">Cuenta de ejemplo: tres platos por viaje y minuto y medio entre salir de cocina y volver. En tu finca cambia con la distancia. Platos grabados por <a className="underline" href="https://freesound.org/s/561014/" target="_blank" rel="noopener noreferrer">TurboFool</a> (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/long-wooden-tables-in-hall-from-above" target="_blank" rel="noopener noreferrer">Burst</a>.</p>
        </div>
      </div>
    </section>
  );
}
