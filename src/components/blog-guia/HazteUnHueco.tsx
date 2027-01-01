import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Punto = { x: number; y: number; nombre: string; bien?: boolean; t: [string, string] };
const MANOS: Punto[] = [
  { x: 24, y: 57, nombre: 'Entre el hombre de la izquierda y la mujer del pelo rizado', t: ['Ahí son pareja', 'Ella está a la derecha de él. Si te metes en medio, los separas.'] },
  { x: 50, y: 55, nombre: 'Entre la mujer del pelo rizado y el hombre de espaldas', bien: true, t: ['Por ahí, sí', 'Ella va con el de su izquierda y él con la de su derecha. Entre los dos no rompes nada.'] },
  { x: 78, y: 53, nombre: 'Entre el hombre de espaldas y la mujer del pelo corto', t: ['Ahí son pareja', 'El hombre de espaldas lleva a la suya a la derecha. Justo esa mano no.'] },
  { x: 36, y: 41, nombre: 'Entre el hombre del fondo y la mujer de detrás', t: ['Esa mano tampoco', 'Están de cara a ti, así que su derecha es tu izquierda. Van juntos.'] },
];
const BOLSO: Punto[] = [
  { x: 43, y: 76, nombre: 'En el centro del corro', bien: true, t: ['Al centro, con los demás', 'Se baila con las dos manos dadas, y así lo veis todos. En la foto ya hay uno.'] },
  { x: 90, y: 86, nombre: 'En el suelo, fuera del corro', t: ['A tu espalda, no', 'Ahí no lo ve nadie. Y el siguiente corro tropieza con él.'] },
  { x: 14, y: 90, nombre: 'Colgado del hombro', t: ['Colgado molesta', 'En los pasos largos los brazos suben a la altura del hombro. El bolso le da al de al lado.'] },
];

/** Una sardana de verdad en una plaza: por qué mano se entra al corro y dónde se deja el bolso. */
export default function HazteUnHueco({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'hazte_hueco');
  const [fase, setFase] = useState(0);
  const [toca, setToca] = useState<Punto | null>(null);
  const puntos = fase === 0 ? MANOS : BOLSO;
  const elige = (p: Punto) => { setToca(p); sonar(p.bien ? '/sounds/guias/aplauso-corto.mp3' : '/sounds/guias/risa-floja.mp3'); };
  const am = { background: '#FFD84D', color: '#161412' };
  const fin = fase === 1 && toca?.bien;
  return (
    <MarcoLibre zona={zona} color="#7F1D1D" titulo="Hazte un hueco" pegada
      figura={
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '1400 / 1014' }}>
          <img src="/images/blog/guias/djgir-corro.jpg" alt="Seis personas vestidas de rojo y blanco bailan una sardana en corro en la plaza de Llançà" className="absolute inset-0 w-full h-full object-cover" />
          {puntos.map((p, i) => (
            <button key={p.nombre} type="button" aria-label={p.nombre} onClick={() => elige(p)} className="absolute w-12 h-12 sm:w-16 sm:h-16 -translate-x-1/2 -translate-y-1/2 rounded-full text-xl sm:text-3xl font-black"
              style={{ left: `${p.x}%`, top: `${p.y}%`, border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,.4)', ...(toca === p ? (p.bien ? { background: '#166534', color: '#fff' } : { background: '#fff', color: '#7F1D1D' }) : am) }}>{i + 1}</button>))}
        </div>}
      creditos={<>Cómo se entra en el corro, según {enlace('https://es.wikipedia.org/wiki/Sardana', 'Wikipedia')}. Las parejas de la foto las suponemos por el sitio que ocupa cada uno. Foto: {enlace('https://commons.wikimedia.org/wiki/File:079_Sardanes_a_la_plaça_Major_(Llançà).JPG', 'Enfo')} (CC BY-SA 4.0), en Wikimedia Commons. Aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')} y risa de {enlace('https://freesound.org/people/craigsmith/sounds/480754/', 'craigsmith')} (CC0). No encontramos una cobla grabada con licencia libre.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">{fase === 0 ? 'Suena una sardana y quieres entrar. En el corro van por parejas, y ella siempre a la derecha de él. ¿Qué dos manos sueltas?' : 'Ya estás dentro, con las dos manos dadas y un bolso colgado.'}</p>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{toca ? toca.t[0] : fase === 0 ? 'Toca un número' : '¿Y el bolso?'}</p>
        {(toca || fase === 1) && <p className="text-lg leading-snug font-bold mt-2">{toca ? toca.t[1] : 'Toca dónde lo dejarías.'}</p>}
        {fin && <p className="text-lg leading-snug font-bold mt-2">Explícalo así en la boda, en un minuto y por el micro, y entra hasta el primo de Cuenca.</p>}
      </div>
      <div className="min-h-[4rem]">
        {toca?.bien && fase === 0 && <button type="button" onClick={() => { setFase(1); setToca(null); zona.current?.scrollIntoView({ block: 'start' }); }} className="px-6 py-4 text-xl font-black" style={am}>Entrar</button>}
        {fin && <button type="button" onClick={() => { setFase(0); setToca(null); }} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><RotateCcw aria-hidden /> Otra sardana</button>}
      </div>
    </MarcoLibre>
  );
}
