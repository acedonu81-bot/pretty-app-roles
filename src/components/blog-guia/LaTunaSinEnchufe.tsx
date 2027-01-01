import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Scissors, TrendingDown } from 'lucide-react';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Llega la tuna con la música puesta: no llevan micro, así que el DJ tiene que quitarse de en medio. */
export default function LaTunaSinEnchufe({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'tuna_sin_enchufe');
  const video = useRef<HTMLVideoElement>(null);
  const [dj, setDj] = useState(80);
  const [como, setComo] = useState<'' | 'corte' | 'baja' | 'mano'>('');
  const [bajando, setBajando] = useState(false);

  useEffect(() => { if (suena) volumen('dj', (dj / 100) ** 1.6); }, [dj, suena, volumen]);
  useEffect(() => { if (!suena) { video.current?.pause(); setBajando(false); } }, [suena]);
  useEffect(() => {
    if (!bajando) return;
    const id = setInterval(() => setDj(d => { if (d <= 2) { setBajando(false); return 0; } return d - 2; }), 100);
    return () => clearInterval(id);
  }, [bajando]);

  const llega = () => {
    setDj(80); setComo(''); setBajando(false);
    const v = video.current;
    if (v) { v.currentTime = 0; void v.play().catch(() => { /* sin vídeo la pieza se entiende igual */ }); }
    void poner([{ id: 'dj', src: '/sounds/guias/deep-house.mp3', volumen: .7 }]);
  };
  const titular = !suena ? 'Están en la puerta' : bajando ? 'Bajando…' : dj > 45 ? 'La tuna mueve la boca' : dj > 12 ? 'Dos fiestas a la vez' : dj > 0 ? 'Casi' : 'Ahora sí';
  const detalle = !suena ? 'Veinte tunos, guitarras, bandurrias y ningún cable. Dales paso.'
    : dj > 45 ? 'Tocan de verdad, pero tu altavoz puede más que veinte personas.'
      : dj > 12 ? 'Cada uno en un tono y a una velocidad. No se disfruta ninguno.'
        : dj > 0 ? 'Todavía se oye un bombo por debajo. Quítalo del todo.'
          : como === 'corte' ? 'Cortar de golpe suena a avería: la gente se gira hacia el DJ y no hacia ellos.' : 'Con la música a cero se oye hasta la pandereta. Cuatro segundos de bajada y nadie se ha dado cuenta.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#7F1D1D', color: '#fff' }}>
      <div className="grid lg:grid-cols-[3fr_2fr] lg:items-center max-w-[110rem] mx-auto">
        <div className="relative overflow-hidden max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10" style={{ aspectRatio: '16 / 9' }}>
          <video ref={video} src="/videos/guias/tuna-salamanca.mp4" poster="/images/blog/guias/djsal-tuna.jpg" preload="none" playsInline loop className="absolute inset-0 w-full h-full object-cover" aria-label="La tuna universitaria canta con guitarras y bandurrias en la Plaza Mayor de Salamanca" />
        </div>
        <div className="px-4 sm:px-8 lg:px-12 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">La tuna no lleva enchufe</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Entran cantando en mitad del baile. Tú llevas la música.</p>
          {!suena
            ? <button type="button" onClick={llega} className="flex items-center gap-2 mt-5 px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Play aria-hidden /> Que pasen</button>
            : <>
              <label className="block mt-4"><span className="text-base font-black">Volumen del DJ: {dj}</span>
                <input type="range" min={0} max={100} value={dj} onChange={e => { setBajando(false); setComo('mano'); setDj(Number(e.target.value)); }} className="block w-full h-10" style={{ accentColor: '#FFD84D' }} /></label>
              <div className="flex flex-wrap gap-2 mt-2">
                <button type="button" disabled={bajando || dj === 0} onClick={() => { setComo('baja'); setBajando(true); }} className="flex items-center gap-2 px-4 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><TrendingDown aria-hidden /> Bajar poco a poco</button>
                <button type="button" disabled={bajando || dj === 0} onClick={() => { setComo('corte'); setDj(0); }} className="flex items-center gap-2 px-4 py-3 text-lg font-black disabled:opacity-50" style={{ border: '2px solid #fff' }}><Scissors aria-hidden /> Cortar</button>
                {dj === 0 && <button type="button" onClick={llega} className="flex items-center gap-2 px-4 py-3 text-lg font-black" style={{ border: '2px solid #fff' }}><RotateCcw aria-hidden /> Otra vez</button>}
                <button type="button" onClick={callar} className="px-4 py-3 text-lg font-black underline">Parar</button>
              </div>
            </>}
          <div aria-live="polite" className="min-h-[7.5rem] mt-4">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{titular}</p>
            <p className="text-lg leading-snug font-bold mt-1">{detalle}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">Vídeo y sonido de la Tuna Universitaria de Salamanca en la Plaza Mayor, grabados por {enlace('https://commons.wikimedia.org/wiki/File:Tuna_Universitaria_de_Salamanca_01.webm', 'Nicolas Vigier')} (CC0). Música del DJ: {enlace('https://freesound.org/people/Teacoma/sounds/394803/', 'Teacoma')}, en Freesound (CC0).</p>
        </div>
      </div>
    </section>
  );
}
