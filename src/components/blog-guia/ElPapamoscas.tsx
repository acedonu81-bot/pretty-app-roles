import { useEffect, useRef, useState } from 'react';
import { Bell, RotateCcw, VolumeX } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CADA = 1500;
type Fase = 'nada' | 'suena' | 'pregunta' | 'visto';
const nueva = (no: number) => { let h = no; while (h === no) h = 5 + Math.floor(Math.random() * 5); return h; };

/** El Papamoscas de Burgos da la hora con la fiesta en marcha y hay que contar las campanadas. */
export default function ElPapamoscas({ articulo }: { articulo: string }) {
  const { zona, poner, golpe, callar, suena } = useMezcla(articulo, 'papamoscas');
  const [fase, setFase] = useState<Fase>('nada');
  const [hora, setHora] = useState(0);
  const [fiesta, setFiesta] = useState(true);
  const [abre, setAbre] = useState(false);
  const [dicho, setDicho] = useState(0);
  const relojes = useRef<number[]>([]);
  const limpia = () => { relojes.current.forEach(clearTimeout); relojes.current = []; };
  useEffect(() => limpia, []);
  // Al salir de la pantalla la mezcla se calla: la cuenta también se para.
  useEffect(() => { if (!suena && fase === 'suena') { limpia(); setAbre(false); setFase('nada'); } }, [suena, fase]);

  const da = async (conFiesta: boolean) => {
    limpia(); const h = nueva(hora);
    setHora(h); setFiesta(conFiesta); setDicho(0); setFase('suena');
    await poner([{ id: 'f', src: conFiesta ? '/sounds/guias/boda-baile.mp3' : '/sounds/guias/murmullo-sala.mp3', volumen: conFiesta ? .9 : .12 }]);
    for (let i = 0; i < h; i++) {
      relojes.current.push(window.setTimeout(() => { void golpe('/sounds/guias/campana-hora.mp3', conFiesta ? .22 : .8); setAbre(true); }, 1200 + i * CADA));
      relojes.current.push(window.setTimeout(() => setAbre(false), 1200 + i * CADA + 650));
    }
    relojes.current.push(window.setTimeout(() => { setFase('pregunta'); callar(); }, 1200 + h * CADA + 400));
  };
  const opciones = [hora - 1, hora, hora + 1, hora + 2].sort((a, b) => a - b);
  const bien = dicho === hora;
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#6B2D1A" titulo="¿Qué hora ha dado?" pegada
      figura={
        <div className="relative overflow-hidden w-full aspect-[97/64] lg:w-auto lg:aspect-[97/142] lg:h-[46rem] lg:ml-auto">
          <div className="absolute inset-x-0 top-0" style={{ aspectRatio: '970 / 1420' }}>
            <img src="/images/blog/guias/djbur-papa.jpg" alt="El Papamoscas de la catedral de Burgos, un autómata con casaca roja y bigote, con una campana al lado y un reloj debajo" width={970} height={1420} className="absolute inset-0 w-full h-full" />
            <div className="absolute" style={{ left: '42.2%', top: '32.95%', width: '9%', height: '2.6%', background: 'rgb(38,14,12)', borderRadius: '45% 45% 50% 50% / 20% 20% 50% 50%', opacity: abre ? 1 : 0 }} />
            <img src="/images/blog/guias/djbur-boca.webp" alt="" data-boca={abre ? 'abierta' : 'cerrada'} className="absolute transition-transform duration-150" style={{ left: `${393 / 9.7}%`, top: `${456 / 14.2}%`, width: `${120 / 9.7}%`, height: `${88 / 14.2}%`, transform: abre ? 'translateY(20%)' : undefined }} />
          </div>
        </div>}
      creditos={<>Campana de {enlace('https://freesound.org/people/CHallSmith/sounds/870585/', 'CHallSmith')} (CC0), que no es la de Burgos; {enlace('https://freesound.org/s/671050/', 'baile de una boda')} y murmullo de {enlace('https://freesound.org/people/peridactyloptrix/sounds/196099/', 'peridactyloptrix')}, en Freesound. Foto: {enlace('https://commons.wikimedia.org/wiki/File:Burgos_-_Catedral_162_-_Papamoscas.jpg', 'Zarateman')} (CC0), con la boca animada por nosotros. Da las horas abriendo y cerrando la boca a cada golpe, según {enlace('https://es.wikipedia.org/wiki/Papamoscas_de_Burgos', 'Wikipedia')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">El Papamoscas abre la boca con cada campanada. Cuéntalas, con la boda montada debajo.</p>
      <div className="mt-5 min-h-[5.5rem]">
        {fase === 'nada' && <button type="button" onClick={() => void da(true)} className="flex items-center gap-2 px-6 py-5 text-xl font-black" style={am}><Bell aria-hidden /> Que dé la hora</button>}
        {fase === 'suena' && <p className="text-2xl font-black py-5" style={{ color: '#FFD84D' }}>Cuenta…</p>}
        {fase === 'pregunta' && <div className="grid grid-cols-4 gap-2 sm:max-w-md">{opciones.map(o => <button key={o} type="button" aria-label={`Las ${o}`} onClick={() => { setDicho(o); setFase('visto'); }} className="py-5 text-2xl font-black" style={am}>{o}</button>)}</div>}
        {fase === 'visto' && <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void da(true)} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={am}><RotateCcw aria-hidden /> Otra hora</button>
          <button type="button" onClick={() => void da(false)} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={{ background: '#fff', color: '#6B2D1A' }}><VolumeX aria-hidden /> Sin la fiesta</button>
        </div>}
      </div>
      <div aria-live="polite" className="min-h-[8rem] mt-3">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{fase === 'nada' ? 'Sube el volumen' : fase === 'suena' ? (fiesta ? 'Con la pista llena' : 'Con la sala vacía') : fase === 'pregunta' ? '¿Cuántas han sido?' : bien ? `Eso es, las ${hora}` : `No, han sido ${hora}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fase === 'nada' ? 'Da entre cinco y nueve campanadas. Empieza a los dos segundos.' : fase === 'suena' ? 'Si te pierdes, mírale la boca.' : fase === 'pregunta' ? 'Di un número.' : bien ? (fiesta ? 'Y eso que estabas atento. En la pista nadie mira el reloj: la hora de cierre se deja escrita.' : 'Sin música lo oye cualquiera. Por eso se pacta antes, y no a las dos de la mañana.') : 'Le pasa a todo el mundo con la música puesta. Que avise una persona, no un reloj.'}</p>
      </div>
    </MarcoLibre>
  );
}
