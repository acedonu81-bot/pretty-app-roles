import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PLAZO = 14;
type Final = '' | 'bien' | 'corte' | 'pisa';

/** Tienes catorce segundos para apagar la música sin que la pista se gire a mirarte. */
export default function BajaSinQueSeNote({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'aurresku');
  const [v, setV] = useState(100);
  const [quedan, setQuedan] = useState(PLAZO);
  const [jugando, setJugando] = useState(false);
  const [final, setFinal] = useState<Final>('');
  const nivel = useRef(100);
  const historia = useRef<number[]>([]);
  const peor = useRef(0);

  useEffect(() => {
    if (!jugando) return;
    const ini = Date.now(); historia.current = [100]; peor.current = 0;
    const id = setInterval(() => {
      const h = historia.current; h.push(nivel.current);
      const antes = h[Math.max(0, h.length - 11)]; // un segundo atrás
      peor.current = Math.max(peor.current, antes - nivel.current);
      const t = PLAZO - (Date.now() - ini) / 1000; setQuedan(Math.max(0, Math.ceil(t)));
      if (t > 0) return;
      setJugando(false);
      setFinal(nivel.current > 6 ? 'pisa' : peor.current > 38 ? 'corte' : 'bien');
      void poner([{ id: 'madera', src: '/sounds/guias/txalaparta.mp3', volumen: 0.85 }, ...(nivel.current > 6 ? [{ id: 'disco', src: '/sounds/guias/baile-disco.mp3', volumen: (nivel.current / 100) * 0.7 }] : [])]);
    }, 100);
    return () => clearInterval(id);
  }, [jugando, poner]);
  useEffect(() => { if (!suena && jugando) setJugando(false); }, [suena, jugando]);

  const mueve = (n: number) => { setV(n); nivel.current = n; volumen('disco', (n / 100) ** 1.6 * 0.8); };
  const empieza = async () => {
    setFinal(''); setV(100); nivel.current = 100; setQuedan(PLAZO);
    await poner([{ id: 'disco', src: '/sounds/guias/baile-disco.mp3', volumen: 0.8 }]);
    setJugando(true);
  };
  return (
    <MarcoPieza zona={zona} color="#166534" foto="djbil-1" alt="Los novios brindan con sus invitados en la pista de baile" pos="50% 40%" titulo="Que nadie mire a la cabina"
      sobre={jugando ? <p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{quedan} s</p> : undefined}
      creditos={<>Lo que suena al final es una txalaparta grabada por {enlace('https://freesound.org/people/kushif/sounds/201160/', 'kushif')}; la música, de {enlace('https://freesound.org/people/josefpres/sounds/572762/', 'josefpres')}. Las dos en Freesound (CC0). El aurresku se baila con {enlace('https://es.wikipedia.org/wiki/Aurresku', 'txistu y tamboril')}. Foto: {enlace('https://www.pexels.com/photo/bride-and-groom-clinking-glasses-of-champagne-with-the-guests-13434437/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Los dantzaris esperan en la puerta. Tienes {PLAZO} segundos para dejar la sala en silencio, bajando tan despacio que nadie se gire.</p>
      <button type="button" onClick={() => { void empieza(); }} disabled={jugando} className="self-start flex items-center gap-2 px-6 py-3 text-lg font-black mt-5 disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{final ? <RotateCcw aria-hidden /> : <Play aria-hidden />} {jugando ? 'Baja ahora' : final ? 'Otra vez' : 'Que suene la fiesta'}</button>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="bsn-v"><span>Volumen de la mesa</span><span className="tabular-nums">{v} %</span></label>
      <input id="bsn-v" type="range" min={0} max={100} value={v} disabled={!jugando} aria-valuetext={`${v} por ciento`} onChange={e => mueve(Number(e.target.value))} className="w-full h-12 disabled:opacity-60" style={{ accentColor: '#FFD84D' }} />
      <div className="flex items-end gap-px h-16 mt-3" aria-hidden>{Array.from({ length: 56 }, (_, i) => {
        const h = historia.current[Math.round((i / 55) * (PLAZO * 10))];
        return <span key={i} className="flex-1" style={{ height: `${final && h !== undefined ? Math.max(4, h) : 4}%`, background: final ? '#BBF7D0' : 'rgba(255,255,255,.3)' }} />;
      })}</div>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{final === 'bien' ? 'Silencio, y nadie sabe por qué' : final === 'corte' ? 'Se han girado todos' : final === 'pisa' ? 'Han empezado con tu música puesta' : jugando ? 'Despacio' : 'Listo cuando quieras'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{final === 'bien' ? 'Los invitados han ido bajando la voz contigo. Ahora se ponen en pie solos.' : final === 'corte' ? 'Has bajado demasiado de golpe. La sala piensa que se ha roto algo. Reparte la bajada en todo el tiempo.' : final === 'pisa' ? `La mesa seguía al ${v} %. Mira al dantzari, no a la pantalla: es él quien marca cuándo.` : jugando ? 'Tiene que llegar a cero justo cuando acabe la cuenta.' : 'Arriba verás los segundos que quedan. Al acabar, sale el dibujo de tu bajada.'}</p>
      </div>
      {final && suena && <button type="button" onClick={callar} className="self-start text-base font-bold underline">Callar</button>}
    </MarcoPieza>
  );
}
