import { useEffect, useState } from 'react';
import { Pause, SlidersHorizontal, Smartphone } from 'lucide-react';
import { useSonidos } from './useSonidos';
import VideoFondo from './VideoFondo';

/** El mismo minuto de fiesta con dos sonidos: el del móvil en la pista y el sacado de la mesa.
 *  Las ondas están medidas de los dos archivos, no dibujadas a ojo. */
const D = 16;
const TOMAS = [
  { id: 'movil', src: '/sounds/guias/disco-movil.mp3', Icon: Smartphone, boton: 'Grabado con el móvil', texto: 'La música llega rota, sin graves, y se oye más a la gente que al altavoz. Quien te ve piensa que tu equipo suena así.',
    onda: [51,48,54,66,59,65,64,58,48,72,44,69,89,92,57,56,74,50,59,47,55,74,51,49,71,81,77,71,84,96,67,84,73,72,67,80,58,80,57,82,100,32,41,48,49,88,89,99,98,90,90,81,69,74,57,53,52,37,42,36,36,41,54,86,93,95,99,88,88,97,92,93,70,67,78,70,69,53,61,56,63,62,56,46,58,79,68,45,87,52,48,54,69,45,43,24] },
  { id: 'mesa', src: '/sounds/guias/disco-mesa.mp3', Icon: SlidersHorizontal, boton: 'Con el sonido de la mesa', texto: 'Misma pista y misma canción. El golpe se nota y el vídeo parece otra fiesta, sin cambiar un solo altavoz.',
    onda: [28,37,82,43,74,21,69,52,34,76,42,31,91,50,54,65,48,26,86,27,11,67,74,24,87,33,63,49,38,29,66,24,18,63,41,28,75,31,35,52,57,24,76,43,11,76,61,25,85,36,50,49,43,23,73,39,27,81,39,23,72,33,38,45,51,19,73,38,25,84,72,25,100,35,84,46,80,25,78,58,34,85,41,26,79,42,70,51,75,31,79,40,28,90,44,13] },
];

export default function SuenaTuVideo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'suena_tu_video');
  const [toma, setToma] = useState(0);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [t, setT] = useState(0);
  const [suena, setSuena] = useState(false);

  useEffect(() => {
    if (!audio) return;
    const paso = () => setT(audio.currentTime / D);
    const on = () => setSuena(true), off = () => setSuena(false);
    audio.addEventListener('timeupdate', paso); audio.addEventListener('playing', on); audio.addEventListener('pause', off);
    return () => { audio.removeEventListener('timeupdate', paso); audio.removeEventListener('playing', on); audio.removeEventListener('pause', off); };
  }, [audio]);

  const poner = (i: number) => {
    if (suena && i === toma) { callar(); return; }
    setToma(i);
    // Se cambia de sonido sin volver al principio, para comparar el mismo compás.
    setAudio(sonar(TOMAS[i].src, { bucle: true, desde: audio ? audio.currentTime % D : 0 }));
  };
  const actual = TOMAS[toma];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#5B1A8B', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight max-w-3xl">Dale al play y cambia de sonido</h2>
        <p className="text-lg mt-3 mb-6 max-w-2xl">Tu vídeo es lo primero que mira quien te va a contratar. Escucha la misma pista grabada de dos formas.</p>
        <div className="relative overflow-hidden">
          <VideoFondo src="/videos/guias/pista-baile.mp4" poster="/images/blog/guias/v-pista-baile.jpg" className="block w-full h-[22rem] sm:h-[30rem] object-cover" />
          <div className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-4 pt-20" style={{ background: 'linear-gradient(transparent, rgba(30,6,50,.92))' }}>
            <p className="text-lg sm:text-2xl font-bold leading-snug mb-4 max-w-2xl min-h-[6.5rem] sm:min-h-[4rem] flex items-end" aria-live="polite">{actual.texto}</p>
            <div className="flex items-center gap-[2px] h-16" aria-hidden="true">{actual.onda.map((h, i) => (
              <span key={i} className="flex-1" style={{ height: `${h}%`, background: i / actual.onda.length < t ? '#FFD84D' : 'rgba(255,255,255,.45)', transition: 'height .25s' }} />))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2">{TOMAS.map(({ id, Icon, boton }, i) => {
          const puesto = suena && toma === i;
          return (
            <button key={id} type="button" onClick={() => poner(i)} aria-pressed={puesto} className="flex items-center justify-center gap-3 px-3 py-5 text-base sm:text-xl font-black"
              style={puesto ? { background: '#FFD84D', color: '#161412' } : { background: i ? '#7A2DB5' : '#6B22A1', color: '#fff' }}>
              {puesto ? <Pause size={22} className="shrink-0" /> : <Icon size={22} className="shrink-0" />}{boton}
            </button>);
        })}</div>
        <p className="text-sm mt-4" style={{ color: '#E9D5FF' }}>La versión del móvil la hemos preparado nosotros: el mismo tema pasado de volumen, con el sonido estrecho de un micrófono pequeño y el público delante. Tema: <a className="underline" href="https://freesound.org/people/szegvari/sounds/607307/" target="_blank" rel="noopener noreferrer">szegvari</a>. Público: <a className="underline" href="https://freesound.org/people/craigsmith/sounds/675102/" target="_blank" rel="noopener noreferrer">craigsmith</a>, los dos CC0. Vídeo: <a className="underline" href="https://mixkit.co/free-stock-video/party/" target="_blank" rel="noopener noreferrer">Mixkit</a>.</p>
      </div>
    </section>
  );
}
