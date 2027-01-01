import { useState } from 'react';
import { Cake } from 'lucide-react';
import { alosDiecisiete, LOS40 } from '@/data/numerosUno';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const QUIEN = [{ id: 'joven', q: 'Quien menos años tiene' }, { id: 'cumple', q: 'Quien cumple' }, { id: 'mayor', q: 'Quien más años tiene' }] as const;

/** Pones las edades de la fiesta y sale lo que era número uno cuando cada uno tenía 17 años. */
export default function LosDiecisiete({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'diecisiete');
  const [edad, setEdad] = useState({ joven: 22, cumple: 40, mayor: 68 });
  const [soplada, setSoplada] = useState(false);
  const salto = alosDiecisiete(edad.joven).anio - alosDiecisiete(edad.mayor).anio;
  const cambia = (id: 'joven' | 'cumple' | 'mayor', v: number) => {
    medir(); setSoplada(false);
    setEdad(e => ({ ...e, [id]: v, joven: Math.min(id === 'joven' ? 70 : e.joven, v), mayor: Math.max(id === 'mayor' ? 19 : e.mayor, v), cumple: id === 'cumple' ? v : id === 'joven' ? Math.max(e.cumple, v) : Math.min(e.cumple, v) }));
  };
  const sopla = () => { setSoplada(true); sonar('/sounds/guias/vela-sopla.mp3').onended = () => { sonar('/sounds/guias/cumple-gente.mp3', { volumen: 0.8 }); }; };
  return (
    <MarcoPieza zona={zona} color="#6D28D9" foto="djcum-2" alt="Una mujer con gorro de fiesta sopla las velas de su tarta con sus amigas detrás" pos="50% 78%" titulo="Lo que sonaba con 17"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{edad.cumple} años</p>}
      creditos={<>Cada canción fue número uno de Los 40 ese año, según {enlace(LOS40, 'las listas de Wikipedia')}. De todas las de cada año hemos cogido una que se baila. Vela de {enlace('https://freesound.org/people/JacobEmanuelMadrid/sounds/656818/', 'JacobEmanuelMadrid')} y gente de {enlace('https://freesound.org/people/theuned/sounds/391869/', 'theuned')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/joyful-birthday-celebration-with-cake-and-friends-33038820/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Pon tres edades de tu fiesta. Te decimos qué era número uno en España cuando cada persona tenía 17 años.</p>
      <div className="mt-4 space-y-4">{QUIEN.map(({ id, q }) => {
        const c = alosDiecisiete(edad[id]);
        return (
          <div key={id} className="px-4 pt-3 pb-3" style={{ background: id === 'cumple' ? '#FFD84D' : 'rgba(255,255,255,.14)', color: id === 'cumple' ? '#161412' : '#fff' }}>
            <label className="flex justify-between gap-3 text-base font-bold" htmlFor={`d17-${id}`}><span>{q}</span><span className="tabular-nums whitespace-nowrap">{edad[id]} años</span></label>
            <input id={`d17-${id}`} type="range" min={19} max={70} value={edad[id]} aria-valuetext={`${edad[id]} años`} onChange={e => cambia(id, Number(e.target.value))} className="w-full h-8" style={{ accentColor: id === 'cumple' ? '#6D28D9' : '#FFD84D' }} />
            <p className="text-xl sm:text-2xl font-black leading-tight">{c.cancion}</p>
            <p className="text-base">{c.artista}, {c.anio}</p>
          </div>);
      })}</div>
      <button type="button" onClick={sopla} className="self-start flex items-center gap-2 px-6 py-3 text-lg font-black mt-5" style={{ background: '#fff', color: '#161412' }}><Cake aria-hidden /> Soplar las velas</button>
      <div aria-live="polite" className="min-h-[7rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{soplada ? 'Ahora, que suene la suya' : salto === 0 ? 'Todos de la misma quinta' : `Tu DJ tiene que cruzar ${salto} ${salto === 1 ? 'año' : 'años'}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{soplada ? 'La canción que entra después de la tarta se elige antes. Díselo al DJ con la hora de las velas.' : salto > 25 ? 'Pásale estas tres al DJ. Que empiece por la más antigua, con los mayores todavía en pie.' : 'Con tan poca diferencia puedes ir a lo tuyo desde el principio.'}</p>
      </div>
    </MarcoPieza>
  );
}
