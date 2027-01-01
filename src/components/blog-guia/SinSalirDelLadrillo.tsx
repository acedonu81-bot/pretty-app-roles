import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Medidas en «ladrillos»: la pareja ocupa medio ladrillo de ancho. */
const ANCHO = .56, ALTO = ANCHO * .532, SEGUNDOS_VUELTA = 3.4, META = 8;
type Fase = 'nada' | 'baila' | 'fuera' | 'bien';

/** El chotis se baila en un ladrillo: la pareja gira sola y hay que evitar que se salga. */
export default function SinSalirDelLadrillo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'ladrillo');
  const [fase, setFase] = useState<Fase>('nada');
  const [vueltas, setVueltas] = useState(0);
  const pies = useRef<HTMLDivElement>(null);
  const m = useRef({ x: 0, v: 0 });

  useEffect(() => {
    if (fase !== 'baila') return;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0, antes = performance.now(), t = 0, dadas = 0;
    m.current = { x: 0, v: Math.random() < .5 ? .05 : -.05 };
    const paso = (ahora: number) => {
      const d = Math.min(.05, (ahora - antes) / 1000); antes = ahora; t += d;
      const p = m.current, giro = (t / SEGUNDOS_VUELTA) * Math.PI * 2;
      p.v += (p.x * 1.5 + Math.sin(t * 1.7) * .16) * d; p.x += p.v * d;
      const r = quieto ? 0 : giro;
      if (pies.current) pies.current.style.transform = `translate(calc(-50% + ${p.x * 100 / ANCHO}%), -50%) rotate(${r}rad)`;
      const mitad = (Math.abs(Math.cos(r)) * ANCHO + Math.abs(Math.sin(r)) * ALTO) / 2;
      const n = Math.floor(t / SEGUNDOS_VUELTA);
      if (n !== dadas) { dadas = n; setVueltas(n); }
      if (Math.abs(p.x) + mitad > .55) { callar(); setFase('fuera'); return; }
      if (n >= META) { callar(); sonar('/sounds/guias/aplauso-corto.mp3'); setFase('bien'); return; }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [fase, callar, sonar]);

  const empieza = () => { setVueltas(0); sonar('/sounds/guias/chotis.mp3', { bucle: true }); setFase('baila'); };
  const empuja = (d: number) => { m.current.v = m.current.v * .35 + d * .17; };
  const boton = 'flex items-center justify-center gap-2 py-5 text-xl font-black disabled:opacity-40 touch-manipulation select-none';
  const amarillo = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#7F1D1D" titulo="Sin salir del ladrillo"
      figura={
        <div className="relative w-full overflow-hidden h-60 sm:h-96 lg:h-[42rem]" style={{ containerType: 'size' }}>
          <div className="absolute inset-0" role="img" aria-label="Suelo de baldosas oscuras con un ladrillo claro en el centro, visto desde arriba" style={{ background: 'url(/images/blog/guias/djmad-suelo.jpg) center / 168cqmin', filter: fase === 'fuera' ? 'saturate(.3)' : undefined }} />
          <div className="absolute left-1/2 top-1/2" style={{ width: '84cqmin', height: '84cqmin', transform: 'translate(-50%,-50%)' }}>
            <div ref={pies} data-pies className="absolute left-1/2 top-1/2" style={{ width: `${ANCHO * 100}%`, transform: 'translate(-50%,-50%)' }}>
              <img src="/images/blog/guias/djmad-pies.webp" alt="Los pies de una pareja, uno frente al otro" width={1000} height={532} className="w-full h-auto block" />
            </div>
          </div>
          <p className="absolute left-3 bottom-3 px-3 py-1 text-lg font-black" style={amarillo}>{vueltas} de {META} vueltas</p>
        </div>}
      creditos={<>Chotis «la garçon» tocado por Esteban Guzón, «Barato», {enlace('https://commons.wikimedia.org/wiki/File:Fundación_Joaquín_Díaz_-_ATO_00666_30_-_Chotis_"la_garçon".ogg', 'Fundación Joaquín Díaz')} (CC BY-SA 3.0). Aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')} (CC0). Fotos de Pexels: {enlace('https://www.pexels.com/photo/two-people-wearing-sports-shoes-9541179/', 'pies')} y {enlace('https://www.pexels.com/photo/photo-of-shoes-on-black-and-white-tiles-4272490/', 'suelo')}, recortadas.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Dicen que para bailar un chotis no hace falta más que un ladrillo. Que no se os vaya la pareja.</p>
      {fase === 'baila' ? (
        <div className="grid grid-cols-2 gap-3 mt-5 sm:max-w-md">
          <button type="button" aria-label="Empujar a la izquierda" onClick={() => empuja(-1)} className={boton} style={amarillo}><ArrowLeft aria-hidden /> Izquierda</button>
          <button type="button" aria-label="Empujar a la derecha" onClick={() => empuja(1)} className={boton} style={amarillo}>Derecha <ArrowRight aria-hidden /></button>
        </div>
      ) : <button type="button" onClick={empieza} className={`${boton} mt-5 px-6 self-start`} style={amarillo}>{fase === 'nada' ? <><Play aria-hidden /> Que suene el chotis</> : <><RotateCcw aria-hidden /> Otro baile</>}</button>}
      <div aria-live="polite" className="min-h-[8rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{fase === 'nada' ? 'Ocho vueltas y aplauso' : fase === 'baila' ? 'Toques cortos' : fase === 'bien' ? 'Castizos del todo' : vueltas < 3 ? 'Os habéis ido al pasillo' : `Os habéis salido en la vuelta ${vueltas + 1}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fase === 'nada' ? 'Giran solos. Tú corriges cuando se escapan hacia un lado.' : fase === 'baila' ? 'Si se van a la derecha, empuja a la izquierda. Antes de que sea tarde.' : fase === 'bien' ? 'Y habéis ocupado un ladrillo. Una pista de boda necesita bastante más: que nadie ponga mesas encima.' : 'En un salón pequeño pasa igual: el segundo paso ya es la mesa de los primos.'}</p>
      </div>
    </MarcoLibre>
  );
}
