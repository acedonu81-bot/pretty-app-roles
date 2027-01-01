import { useState } from 'react';
import { Hand, Music } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const SITIOS = [
  { id: 'iglesia', nombre: 'Iglesia', eco: '4 segundos', alt: 'Una iglesia de piedra vacía, con arcos de medio punto', bajo: 'Se amontonan ocho golpes de bombo. Aquí se pone un cuarteto o una gaita, no una sesión.' },
  { id: 'claustro', nombre: 'Claustro', eco: '2 segundos', alt: 'La galería de un claustro de piedra con el techo abovedado', bajo: 'Cuatro golpes a la vez. Se arregla con altavoces pequeños, cerca de la gente y a poco volumen.' },
  { id: 'salon', nombre: 'Salón', eco: 'medio segundo largo', alt: 'Un salón de banquetes con las mesas puestas y moqueta', bajo: 'Manteles, cortinas y gente se comen el eco. El bajo ya se puede subir.' },
  { id: 'carballeira', nombre: 'Carballeira', eco: 'casi nada', alt: 'Mesas de boda en un jardín con árboles y bombillas', bajo: 'No vuelve nada. Suena limpio, pero la fuerza se escapa: hacen falta más altavoces.' },
];

/** Das una palmada en cuatro sitios de boda y oyes cuánto tarda en apagarse; luego, con música. */
export default function DaUnaPalmada({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'palmada');
  const [i, setI] = useState(1);
  const [que, setQue] = useState<'' | 'palmada' | 'musica'>('');
  const s = SITIOS[i];
  const toca = (q: 'palmada' | 'musica', n = i) => { setQue(q); sonar(`/sounds/guias/${q}-${SITIOS[n].id}.mp3`); };
  return (
    <MarcoPieza zona={zona} color="#14532D" foto={`djsan-${s.id}`} alt={s.alt} pos="50% 55%" titulo="Da una palmada"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-xl sm:text-3xl" style={{ background: '#FFD84D', color: '#161412' }}>{s.nombre}</p>}
      creditos={<>El eco está calculado para cuatro sitios tipo, no grabado en Santiago. Palmada de {enlace('https://freesound.org/people/florianreichelt/sounds/405624/', 'florianreichelt')} y música de {enlace('https://freesound.org/people/hardcore%20scm/sounds/729623/', 'hardcore scm')}, en Freesound (CC0). Fotos de ejemplo: {enlace('https://www.pexels.com/photo/hallway-inside-the-salisbury-cathedral-14336072/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Hazlo el día que visites el sitio de la boda. Aquí puedes probar en cuatro: elige uno y escucha.</p>
      <div className="grid grid-cols-2 gap-2 mt-5" role="group" aria-label="Sitio">{SITIOS.map((x, n) => (
        <button key={x.id} type="button" aria-pressed={i === n} onClick={() => { setI(n); toca(que || 'palmada', n); }} className="px-3 py-3 text-lg font-black" style={{ background: i === n ? '#fff' : 'transparent', color: i === n ? '#161412' : '#fff', border: '2px solid #fff' }}>{x.nombre}</button>))}</div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={() => toca('palmada')} className="flex items-center gap-2 px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}><Hand aria-hidden /> Dar la palmada</button>
        <button type="button" onClick={() => toca('musica')} className="flex items-center gap-2 px-5 py-3 text-lg font-black" style={{ border: '2px solid #fff' }}><Music aria-hidden /> Poner música</button>
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{que ? `Tarda ${s.eco} en apagarse` : 'Empieza por el claustro'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{que === 'musica' ? s.bajo : que ? 'Ahora pon la música en el mismo sitio y fíjate en el bombo.' : 'Cuanto más tarda en apagarse la palmada, peor se entiende la música.'}</p>
      </div>
    </MarcoPieza>
  );
}
