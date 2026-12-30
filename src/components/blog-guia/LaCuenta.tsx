import { useEffect, useRef, useState } from 'react';
import { rangoPersonal } from '@/data/preciosOficios';
import { useSonidos } from './useSonidos';

const RATOS = [
  { id: 'coctel', nombre: 'Cóctel', que: 'camareros con bandeja', uno: 'camarero con bandeja', por: 20, max: 3 },
  { id: 'cena', nombre: 'Cena sentada', que: 'camareros en mesas', uno: 'camarero en mesas', por: 10, max: 4 },
  { id: 'barra', nombre: 'Barra libre', que: 'personas en barra', uno: 'persona en barra', por: 35, max: 6 },
] as const;
type Rato = (typeof RATOS)[number]['id'];

/** La cuenta de papel de una noche: pones invitados y horas, y se va imprimiendo. */
export default function LaCuenta({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'la_cuenta');
  const [invitados, setInvitados] = useState(100);
  const [horas, setHoras] = useState<Record<Rato, number>>({ coctel: 1, cena: 3, barra: 0 });
  const espera = useRef<number>();
  const imprimir = () => { window.clearTimeout(espera.current); espera.current = window.setTimeout(() => sonar('/sounds/guias/cuenta.mp3', { volumen: 0.6 }), 220); };
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const lineas = RATOS.filter(r => horas[r.id] > 0).map(r => {
    const gente = Math.ceil(invitados / r.por);
    return { ...r, gente, h: horas[r.id], total: gente * horas[r.id] };
  });
  const total = lineas.reduce((s, l) => s + l.total, 0);
  const pico = Math.max(0, ...lineas.map(l => l.gente));
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#C2410C', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 grid lg:grid-cols-[1fr_26rem] gap-5 lg:gap-20 items-start">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">La cuenta, por favor</h2>
          <p className="text-lg mt-2 mb-4 sm:mb-7">Pon los invitados y las horas. El papel sale solo.</p>
          <label className="block text-xl font-black">
            <span className="flex justify-between items-baseline">Invitados <span className="text-4xl tabular-nums">{invitados}</span></span>
            <input type="range" min={20} max={300} step={10} value={invitados} onChange={e => { setInvitados(+e.target.value); imprimir(); }} className="w-full mt-3 h-2 cursor-pointer" style={{ accentColor: '#FFD84D' }} />
          </label>
          {RATOS.map(r => (
            <div key={r.id} className="flex items-center justify-between gap-4 py-2.5 sm:py-4 mt-1" style={{ borderTop: '1px solid rgba(255,255,255,.45)' }}>
              <p className="text-xl font-black leading-tight">{r.nombre}<span className="block text-base font-normal"><span className="sm:hidden">Uno cada {r.por}</span><span className="hidden sm:inline">Uno por cada {r.por} personas</span></span></p>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" aria-label={`Menos horas de ${r.nombre.toLowerCase()}`} disabled={!horas[r.id]} onClick={() => { setHoras(h => ({ ...h, [r.id]: h[r.id] - 1 })); imprimir(); }} className="w-12 h-12 text-3xl font-black leading-none disabled:opacity-40" style={{ border: '2px solid #fff' }}>−</button>
                <span className="w-16 text-center text-2xl font-black tabular-nums" aria-live="polite">{horas[r.id]} h</span>
                <button type="button" aria-label={`Más horas de ${r.nombre.toLowerCase()}`} disabled={horas[r.id] >= r.max} onClick={() => { setHoras(h => ({ ...h, [r.id]: h[r.id] + 1 })); imprimir(); }} className="w-12 h-12 text-3xl font-black leading-none disabled:opacity-40" style={{ background: '#FFD84D', color: '#161412' }}>+</button>
              </div>
            </div>))}
        </div>
        <div>
          <div className="mx-auto max-w-md h-3 rounded-full" style={{ background: '#3B1306' }} aria-hidden />
          <div className="mx-auto max-w-[24rem] -mt-1.5 px-6 pt-5 lg:pt-8 pb-10 font-mono text-base" style={{ background: '#FFFEFA', color: '#161412', clipPath: 'polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))' }}>
            <p className="text-center font-bold text-lg">CAMAREROS</p>
            <p className="text-center text-sm pb-4 mb-4" style={{ borderBottom: '2px dashed #161412' }}>Mesa para {invitados}<span className="lg:hidden block text-2xl font-bold mt-1 whitespace-nowrap">{total ? rangoPersonal(total) : 'Nada aún'}</span></p>
            <ul>{RATOS.map(r => {
              const l = lineas.find(x => x.id === r.id);
              return (
                <li key={r.id} className="grid motion-safe:transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: l ? '1fr' : '0fr' }}>
                  <div className="overflow-hidden">{l && <div className="pb-4"><p className="flex justify-between gap-3 font-bold"><span>{l.gente} {l.gente === 1 ? r.uno : r.que}</span><span className="shrink-0">x {l.h} h</span></p><p className="text-right text-sm">{rangoPersonal(l.total)}</p></div>}</div>
                </li>);
            })}</ul>
            <div className="pt-4" style={{ borderTop: '2px dashed #161412' }} aria-live="polite">
              <p className="flex justify-between"><span>Horas en total</span><span>{total}</span></p>
              <p className="flex justify-between"><span>A la vez, como mucho</span><span>{pico}</span></p>
              <p className="font-bold mt-4">TOTAL</p>
              <p className="text-3xl font-bold text-right whitespace-nowrap">{total ? rangoPersonal(total) : 'Nada aún'}</p>
            </div>
            <p className="text-xs leading-relaxed mt-5">Solo la mano de obra, con la tarifa por hora que publica el personal de sala en XPEAK. Faltan montaje, recogida, viaje e IVA. Es orientativo.</p>
          </div>
          <p className="text-xs mt-5 text-center">Impresora de caja grabada por <a className="underline" href="https://freesound.org/s/217181/" target="_blank" rel="noopener noreferrer">lolamadeus</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
