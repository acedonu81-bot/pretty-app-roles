import { useEffect, useState } from 'react';
import { Mic, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const TEMAS = [
  { t: 'La máquina de café', ok: true, d: 'Se ríe hasta el que la arregla.' },
  { t: 'El sueldo de cada uno', ok: false, d: 'Silencio. Y mañana, tres personas en recursos humanos.' },
  { t: 'La impresora del segundo', ok: true, d: 'Todos la odian. Todos ríen.' },
  { t: 'Los despedidos de marzo', ok: false, d: 'Había dos amigos suyos en la mesa cuatro.' },
  { t: 'Reuniones que eran un correo', ok: true, d: 'Aplaude hasta quien las convoca.' },
  { t: 'El divorcio de una compañera', ok: false, d: 'Ella está en la sala. Se ha levantado.' },
  { t: 'El grupo de WhatsApp', ok: true, d: 'Carcajada. Alguien saca el móvil para enseñarlo.' },
  { t: 'Política', ok: false, d: 'Media sala ríe y la otra media mira el plato.' },
];

/** Tachas los temas que no quieres oír en la cena y el cómico suelta todo lo que has dejado. */
export default function TachaLosTemas({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'tacha_temas');
  const [fuera, setFuera] = useState<number[]>([]);
  const [paso, setPaso] = useState(-1);
  const quedan = TEMAS.map((_, i) => i).filter(i => !fuera.includes(i));
  const fin = paso >= quedan.length, dice = paso >= 0 && !fin ? TEMAS[quedan[paso]] : null;

  useEffect(() => {
    if (!dice) return;
    sonar(dice.ok ? '/sounds/guias/risa-grande.mp3' : '/sounds/guias/grillos.mp3');
    const id = setTimeout(() => setPaso(p => p + 1), 3000);
    return () => clearTimeout(id);
  }, [dice, sonar]);
  useEffect(() => { if (fin) callar(); }, [fin, callar]);

  const malos = quedan.filter(i => !TEMAS[i].ok).length, buenos = quedan.length - malos;
  const final = malos === 0 && buenos === 4 ? ['Cena redonda', 'Cuatro risas y nadie tocado. Esa lista se la mandas al cómico una semana antes.']
    : malos === 0 ? [`${buenos} ${buenos === 1 ? 'risa' : 'risas'} y ningún susto`, 'Nadie se ofende, pero le has quitado chistes que eran de todos. Prohíbe personas, no cacharros.']
      : [`${malos} ${malos === 1 ? 'silencio incómodo' : 'silencios incómodos'}`, 'El cómico no podía saberlo. Nadie se lo había dicho.'];
  const am = { background: '#FFD84D', color: '#161412' };
  const empieza = () => { setPaso(0); zona.current?.scrollIntoView({ block: 'start' }); };
  return (
    <MarcoLibre zona={zona} color="#7F1D1D" titulo="Tacha lo que no se toca" pegada
      figura={
        <div className="relative overflow-hidden h-60 sm:h-96 lg:h-[44rem]" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/humcena-micro.jpg" alt="Un hombre con camiseta de rayas y gafas habla por un micrófono delante de un neón" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '85% 30%' }} />
          {dice && <p key={paso} className="absolute left-3 top-3 sm:left-8 sm:top-8 max-w-[52%] px-3 sm:px-6 py-2 sm:py-4 text-xl sm:text-4xl font-black leading-tight" style={dice.ok ? am : { background: '#fff', color: '#7F1D1D' }}>{dice.t}</p>}
        </div>}
      creditos={<>Los temas son inventados, pero los hemos oído todos. Foto: {enlace('https://www.pexels.com/photo/man-holding-a-mic-10078868/', 'Pexels')}. Risas de {enlace('https://freesound.org/people/craigsmith/sounds/480754/', 'craigsmith')} y grillos, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">El cómico trae ocho temas. Toca los que no quieres oír en la cena de tu empresa.</p>
      {paso < 0 && <>
        <ul className="grid sm:grid-cols-2 gap-2 mt-4">{TEMAS.map((t, i) => {
          const x = fuera.includes(i);
          return <li key={t.t}><button type="button" aria-pressed={x} onClick={() => setFuera(f => (x ? f.filter(y => y !== i) : [...f, i]))} className="w-full text-left px-4 py-3 text-lg font-black" style={x ? { background: '#4C0F0F', color: '#F3C9C9', textDecoration: 'line-through', textDecorationThickness: 3 } : { background: '#fff', color: '#7F1D1D' }}>{t.t}</button></li>;
        })}</ul>
        <button type="button" disabled={!quedan.length} onClick={empieza} className="flex items-center justify-center gap-2 px-6 py-4 mt-3 text-xl font-black disabled:opacity-50" style={am}><Mic aria-hidden /> Que salga</button>
      </>}
      <div aria-live="polite" className={paso < 0 ? 'sr-only' : 'min-h-[10rem] mt-5'}>
        {dice && <><p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice.ok ? 'Risas' : 'Grillos'}</p><p className="text-xl leading-snug font-bold mt-2">{dice.d}</p></>}
        {fin && <><p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{final[0]}</p><p className="text-xl leading-snug font-bold mt-2">{final[1]}</p></>}
      </div>
      {fin && <button type="button" onClick={() => setPaso(-1)} className="self-start flex items-center gap-2 px-6 py-4 mt-3 text-xl font-black" style={am}><RotateCcw aria-hidden /> Cambiar la lista</button>}
    </MarcoLibre>
  );
}
