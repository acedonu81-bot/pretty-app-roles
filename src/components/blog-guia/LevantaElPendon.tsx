import { useEffect, useRef, useState } from 'react';
import { MoveLeft, MoveRight, Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const META = 15, CAE = 38;
type Fase = 'nada' | 'sopla' | 'cae' | 'bien';

/** Un pendón leonés de verdad, recortado: se aguanta derecho tirando de los dos cordeles mientras cambia el viento. */
export default function LevantaElPendon({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena, golpe } = useMezcla(articulo, 'levanta_pendon');
  const [fase, setFase] = useState<Fase>('nada');
  const [a, setA] = useState(0);
  const [t, setT] = useState(0);
  const [tira, setTira] = useState(0);
  const s = useRef({ a: 0, v: 0, tira: 0 });

  useEffect(() => {
    if (fase !== 'sopla') return;
    const t0 = performance.now(), azar = Math.random() * 6;
    let antes = t0;
    const id = setInterval(() => {
      const ahora = performance.now(), d = Math.min(.05, (ahora - antes) / 1000), q = s.current, seg = (ahora - t0) / 1000; antes = ahora;
      const viento = (9 + seg * 1.5) * (Math.sin(seg * 1.1 + azar) + .5 * Math.sin(seg * 2.3 + azar * 2));
      q.v += (q.a * 2.2 + viento + q.tira * 62 - q.v * 1.5) * d; q.a += q.v * d;
      setA(q.a); setT(seg); volumen('viento', Math.min(1, .25 + Math.abs(viento) / 40));
      if (Math.abs(q.a) > CAE) { setFase('cae'); setA(Math.sign(q.a) * 84); callar(); } else if (seg >= META) { setFase('bien'); setA(0); void golpe('/sounds/guias/gente-vitorea.mp3', .9); volumen('viento', .15); }
    }, 25);
    return () => clearInterval(id);
  }, [fase, volumen, callar, golpe]);
  useEffect(() => { if (!suena && fase === 'sopla') setFase('nada'); }, [suena, fase]);

  const coge = (d: number) => { s.current.tira = d; setTira(d); };
  const empieza = async () => {
    s.current = { a: 0, v: 0, tira: 0 }; setA(0); setT(0); coge(0);
    await poner([{ id: 'viento', src: '/sounds/guias/pendon-ondea.mp3', volumen: .3 }]);
    setFase('sopla');
  };
  const cordel = (d: number, nombre: string) => (
    <button type="button" aria-label={nombre} disabled={fase !== 'sopla'} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); coge(d); }} onPointerUp={() => coge(0)} onPointerCancel={() => coge(0)} onContextMenu={e => e.preventDefault()}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); coge(d); } }} onKeyUp={() => coge(0)} onBlur={() => coge(0)}
      className="flex-1 flex items-center justify-center gap-2 py-6 text-xl font-black select-none touch-none disabled:opacity-50" style={tira === d ? { background: '#fff', color: '#14532D' } : { background: '#FFD84D', color: '#161412' }}>
      {d < 0 ? <><MoveLeft aria-hidden /> Tirar</> : <>Tirar <MoveRight aria-hidden /></>}
    </button>);
  const dice = fase === 'nada' ? ['Quince segundos', 'Si se va a un lado, tira del otro. Tirones cortos: si te pasas, se te viene encima.']
    : fase === 'sopla' ? [`Aguanta ${Math.max(0, Math.ceil(META - t))}`, Math.abs(a) < 10 ? 'Va derecho.' : a > 0 ? 'Se va a la derecha.' : 'Se va a la izquierda.']
      : fase === 'cae' ? [`Al suelo en ${t.toFixed(1).replace('.', ',')} s`, 'Un toldo mal atado hace lo mismo, y ese cae encima de las mesas.'] : ['Aguantado', 'Con dos cordeles y gente atenta. Un altavoz en alto pide lo mismo: dos puntos de sujeción y peso abajo.'];
  const rad = (a - 1) * Math.PI / 180, L = 34, px = 26.8 + Math.sin(rad) * L, py = 69 - Math.cos(rad) * L;
  return (
    <MarcoLibre zona={zona} color="#14532D" titulo="Levanta el pendón" pegada
      figura={
        <div className="relative mx-auto overflow-hidden w-full max-w-[23rem] sm:max-w-[36rem] lg:max-w-none aspect-square" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/djleo-campo.jpg" alt="Romería en la provincia de León, con gente en la carretera y pendones al fondo" className="absolute inset-0 w-full h-full object-cover" />
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden>
            <path d={`M${px} ${py} Q ${px - 14} ${py + 20} 3 76`} fill="none" stroke="#F8F4E6" strokeWidth={tira < 0 ? .9 : .45} />
            <path d={`M${px} ${py} Q ${px + 16} ${py + 22} 56 77`} fill="none" stroke="#F8F4E6" strokeWidth={tira > 0 ? .9 : .45} />
          </svg>
          <img src="/images/blog/guias/djleo-pendon.webp" alt="Pendón leonés de color verde" data-a={a.toFixed(0)} className="absolute" style={{ left: '24%', top: '8.8%', width: '26%', transformOrigin: '10.8% 100%', transform: `rotate(${a}deg)`, transition: fase === 'cae' ? 'transform .7s ease-in' : undefined }} />
          {fase === 'sopla' && <div className="absolute inset-x-0 bottom-0 h-4" style={{ background: 'rgba(255,255,255,.6)' }}><div className="h-full" style={{ width: `${Math.min(100, t / META * 100)}%`, background: '#FFD84D' }} /></div>}
        </div>}
      creditos={<>Pendón y campo salen de la misma foto, de {enlace('https://commons.wikimedia.org/wiki/File:Romería_Virgen_de_Castrotierra_2022_02.jpg', 'Rodelar')} (CC BY-SA 4.0), recortada por nosotros. Medidas de los pendones, en el {enlace('https://www.diariodeleon.es/cultura/260922/2098140/pendones-concejiles-leon-san-froilan.html', 'Diario de León')}. Tela al viento de {enlace('https://freesound.org/s/146272/', 'felix.blume')} y público de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Los grandes miden hasta 15 metros. Mantenlo de pie tirando de los cordeles.</p>
      <div className="flex gap-2 mt-4">{cordel(-1, 'Tirar del cordel izquierdo')}{cordel(1, 'Tirar del cordel derecho')}</div>
      {fase !== 'sopla' && <button type="button" onClick={() => void empieza()} className="flex items-center justify-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={{ background: '#fff', color: '#14532D' }}>{fase === 'nada' ? <><Play aria-hidden /> Que sople</> : <><RotateCcw aria-hidden /> Otra vez</>}</button>}
      <div aria-live="polite" className="min-h-[7.5rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
