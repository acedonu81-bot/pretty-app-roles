import { useState } from 'react';
import { MENUS_COMUNION, totalComunion } from '@/data/menusComunion';
import { euros } from '@/data/tarifasDj';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const dinero = (n: number) => `${euros(Math.round(n))} €`;

/** Pones adultos y niños y sale la cuenta de la misma comunión en seis sitios con folleto publicado. */
export default function SeisMesasPuestas({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'seis_mesas');
  const [adultos, setAdultos] = useState(38);
  const [ninos, setNinos] = useState(12);
  const [caro, setCaro] = useState<0 | 1>(0);
  const mesas = MENUS_COMUNION.map(m => ({ ...m, total: totalComunion(m, adultos, ninos, caro) })).sort((a, b) => a.total - b.total);
  const [min, max] = [mesas[0].total, mesas[mesas.length - 1].total];
  const comoAdultos = ninos * (mesas[0].adulto[caro] - mesas[0].nino[caro]);
  const pon = () => sonar('/sounds/guias/poner-mesa.mp3', { desde: 3 + Math.random() * 18 });
  return (
    <MarcoPieza zona={zona} derecha color="#166534" foto="comucat-2" alt="Una tarta blanca de comunión con una cruz y el nombre de la niña" pos="50% 55%" titulo="La misma comunión en seis sitios"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{adultos + ninos} a la mesa</p>}
      creditos={<>Precios por persona, con IVA y bebida, del folleto de cada sitio, leídos el 31 de diciembre de 2026: {MENUS_COMUNION.map((m, i) => <span key={m.id}>{i ? ', ' : ''}{enlace(m.url, `${m.nombre} ${m.anio}`)}</span>)}. La tarta, la barra libre y la animación pueden ir aparte. Mesa que se pone de {enlace('https://freesound.org/people/YleArkisto/sounds/333791/', 'YleArkisto')}, en Freesound (CC BY 4.0). Foto: {enlace('https://www.pexels.com/photo/communion-cake-with-personalized-topper-36027417/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Son seis menús de verdad, de los que se pueden reservar. Pon tu gente y mira la cuenta.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="com-adultos"><span>Mayores</span><span className="tabular-nums">{adultos}</span></label>
      <input id="com-adultos" type="range" min={10} max={90} value={adultos} onChange={e => { setAdultos(Number(e.target.value)); medir(); }} onPointerUp={pon} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="com-ninos"><span>Niños</span><span className="tabular-nums">{ninos}</span></label>
      <input id="com-ninos" type="range" min={0} max={40} value={ninos} onChange={e => { setNinos(Number(e.target.value)); medir(); }} onPointerUp={pon} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div role="group" aria-label="Qué menú" className="flex gap-1.5 mt-3">{([0, 1] as const).map(v => (
        <button key={v} type="button" aria-pressed={caro === v} onClick={() => { setCaro(v); pon(); }} className="px-4 py-3 text-base font-black" style={caro === v ? { background: '#FFD84D', color: '#161412' } : { background: '#14532D', color: '#fff' }}>{v ? 'El menú más completo' : 'El más sencillo'}</button>))}</div>
      <ul className="mt-5" aria-live="polite">{mesas.map((m, i) => (
        <li key={m.id} className="relative flex justify-between items-baseline gap-3 px-3 py-2 mb-1 font-bold" style={{ background: '#14532D' }}>
          <span aria-hidden className="absolute left-0 top-0 bottom-0 transition-[width] duration-300" style={{ width: `${(m.total / max) * 100}%`, background: i ? '#15803D' : '#CA8A04' }} />
          <span className="relative leading-tight">{m.nombre}<span className="block text-sm font-normal">{m.donde}</span></span><span className="relative text-xl font-black tabular-nums whitespace-nowrap">{dinero(m.total)}</span>
        </li>))}</ul>
      <p className="text-lg leading-snug font-bold mt-3 min-h-[5.5rem]">{max > min && <>Del primero al último hay {dinero(max - min)}. </>}{ninos > 0 && comoAdultos > 0 && <>Y ojo con esto: si a los niños les ponen menú de mayor, en el más barato pagas {dinero(comoAdultos)} más.</>}</p>
    </MarcoPieza>
  );
}
