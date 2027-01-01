import { useEffect, useRef, useState } from 'react';
import { Flame, Music, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Segundo en que suena el último petardo de la grabación, y lo que se aguanta en silencio. */
const FIN = 10, MARGEN = 1.6, TOPE = 15;
type Fase = 'nada' | 'arde' | 'pronto' | 'bien' | 'tarde';
const DICE: Record<Fase, [string, string]> = {
  nada: ['Todo el mundo espera', 'Enciende y pulsa la música cuando acabe el último petardo.'],
  arde: ['Aguanta', 'A mitad hace una pausa. No te fíes.'],
  pronto: ['Demasiado pronto', 'La canción ha empezado debajo de los petardos y nadie la ha oído. Ahora ya no se puede repetir.'],
  bien: ['Justo ahí', 'El último petardo, el humo y la canción. Las fotos buenas son de este momento.'],
  tarde: ['Se ha enfriado', 'Ha habido un silencio largo y la gente ha sacado el móvil. Con dos segundos menos era perfecto.'],
};

/** La traca a la salida de la boda: hay que entrar con la música en cuanto acaba. */
export default function EnciendeLaTraca({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'enciende_traca');
  const [fase, setFase] = useState<Fase>('nada');
  const [t, setT] = useState(0);
  const [nota, setNota] = useState('');
  const empieza = useRef(0);

  useEffect(() => {
    if (fase !== 'arde') return;
    const id = setInterval(() => {
      const s = (Date.now() - empieza.current) / 1000; setT(s);
      if (s > TOPE) { setNota(''); setFase('tarde'); }
    }, 100);
    return () => clearInterval(id);
  }, [fase]);

  const enciende = () => {
    callar(); setT(0); setNota(''); empieza.current = Date.now(); setFase('arde');
    const a = sonar('/sounds/guias/traca.mp3');
    a.onplaying = () => { empieza.current = Date.now() - a.currentTime * 1000; a.onplaying = null; };
  };
  const musica = () => {
    const s = (Date.now() - empieza.current) / 1000, d = s - FIN;
    const r: Fase = d < -.1 ? 'pronto' : d <= MARGEN ? 'bien' : 'tarde';
    setNota(`${Math.abs(d).toFixed(1).replace('.', ',')} segundos ${d < 0 ? 'antes' : 'después'} del último petardo`);
    sonar('/sounds/guias/funk-110.mp3', { bucle: true, solo: r !== 'pronto', volumen: .8 });
    if (r === 'bien') sonar('/sounds/guias/gente-vitorea.mp3', { solo: false });
    setFase(r);
  };
  const queda = fase === 'nada' ? 1 : fase === 'arde' || fase === 'pronto' ? Math.max(0, 1 - t / FIN) : 0;
  const humo = fase === 'arde' ? Math.min(.75, t / 9) : fase === 'nada' ? 0 : .5;
  return (
    <MarcoPieza zona={zona} color="#9A3412" foto="djcas-salida" alt="Una pareja de recién casados baja las escaleras de la iglesia entre invitados que aplauden" pos="50% 40%" titulo="Enciende la traca"
      sobre={<>
        <div className="absolute inset-0 pointer-events-none transition-opacity duration-700" style={{ opacity: humo, background: 'radial-gradient(120% 75% at 50% 105%, rgba(255,255,255,.95), rgba(255,255,255,.5) 45%, transparent 75%)' }} />
        <div className="absolute inset-x-4 bottom-5 h-3" aria-hidden>
          <div className="absolute right-0 h-full" style={{ width: `${queda * 100}%`, background: 'repeating-linear-gradient(90deg,#C81E1E 0 9px,transparent 9px 14px)' }} />
          {fase === 'arde' && queda > 0 && <span className="absolute -top-3 w-9 h-9 rounded-full" style={{ right: `calc(${queda * 100}% - 18px)`, background: 'radial-gradient(#fff 15%,#FFD84D 45%,transparent 70%)' }} />}
        </div>
      </>}
      creditos={<>Petardos de {enlace('https://freesound.org/people/iliyabylich04/sounds/651328/', 'iliyabylich04')}, gente de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')} y música con bucles de {enlace('https://freesound.org/people/josefpres/sounds/483627/', 'josefpres')} y {enlace('https://freesound.org/people/CVLTIV8R/sounds/687974/', 'CVLTIV8R')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/the-bride-and-groom-walking-out-of-the-church-26965603/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Salen los novios, arde la mecha y tú tienes la canción preparada. Sube el volumen del móvil.</p>
      <div className="mt-6">
        {fase === 'nada' ? <button type="button" onClick={enciende} className="flex items-center gap-2 px-6 py-5 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Flame aria-hidden /> Encender la mecha</button>
          : fase === 'arde' ? <button type="button" onClick={musica} className="flex items-center justify-center gap-2 w-full sm:w-80 px-6 py-5 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Music aria-hidden /> ¡Música!</button>
            : <button type="button" onClick={enciende} className="flex items-center gap-2 px-6 py-5 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw aria-hidden /> Otra traca</button>}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{DICE[fase][0]}</p>
        {nota && <p className="text-base font-bold mt-1">{nota}</p>}
        <p className="text-lg leading-snug font-bold mt-1">{DICE[fase][1]}</p>
      </div>
    </MarcoPieza>
  );
}
