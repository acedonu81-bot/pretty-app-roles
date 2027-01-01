import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Pause, Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Segundo en que entra el estribillo y lo que tarda el cable si no se frena. */
const ESTRIBILLO = 14, BAJADA = 8.5, MARGEN = 1;
type Fase = 'nada' | 'vuela' | 'fin';

/** Celedón baja por el cable y tiene que llegar al balcón justo cuando entra el estribillo. */
export default function BajaCeledon({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, segundos, suena, golpe } = useMezcla(articulo, 'baja_celedon');
  const [fase, setFase] = useState<Fase>('nada');
  const [suelta, setSuelta] = useState(false);
  const [p, setP] = useState(0);
  const [t, setT] = useState(0);
  const [llego, setLlego] = useState(0);
  const s = useRef({ p: 0, suelta: false, estribillo: false });

  useEffect(() => {
    if (fase !== 'vuela') return;
    let antes = performance.now();
    const id = setInterval(() => {
      const ahora = performance.now(), d = (ahora - antes) / 1000, seg = segundos(); antes = ahora;
      const q = s.current;
      if (q.suelta) q.p = Math.min(1, q.p + d / BAJADA);
      setP(q.p); setT(seg);
      if (!q.estribillo && seg >= ESTRIBILLO) { q.estribillo = true; volumen('lejos', 0); volumen('cerca', .9); }
      if (q.p >= 1 || seg > ESTRIBILLO + 8) { setLlego(q.p >= 1 ? seg : 99); setFase('fin'); if (Math.abs(seg - ESTRIBILLO) <= MARGEN) { volumen('lejos', 0); volumen('cerca', .9); void golpe('/sounds/guias/gente-vitorea.mp3', .9); } }
    }, 50);
    return () => clearInterval(id);
  }, [fase, segundos, volumen, golpe]);
  useEffect(() => { if (!suena && fase === 'vuela') setFase('nada'); }, [suena, fase]);

  const empieza = async () => {
    s.current = { p: 0, suelta: false, estribillo: false }; setP(0); setT(0); setSuelta(false); setFase('nada');
    await poner([{ id: 'lejos', src: '/sounds/guias/disco-movil.mp3', volumen: .55, filtro: { tipo: 'lowpass', hz: 420 } }, { id: 'cerca', src: '/sounds/guias/disco-movil.mp3', volumen: 0 }]);
    setFase('vuela');
  };
  const cuerda = () => { const v = !s.current.suelta; s.current.suelta = v; setSuelta(v); };
  const d = llego - ESTRIBILLO, bien = Math.abs(d) <= MARGEN;
  const dice = fase === 'nada' ? ['Está arriba, en la torre', 'Empieza la música bajita. En el segundo catorce rompe.'] : fase === 'vuela' ? [t < ESTRIBILLO ? `Faltan ${Math.ceil(ESTRIBILLO - t)} segundos` : 'Ya ha roto', suelta ? 'Baja. Si va muy deprisa, frena.' : 'Está quieto en el cable.']
    : llego === 99 ? ['Se ha quedado colgado', 'La canción ha seguido sin él. Alguien tiene que mirar el reloj.'] : bien ? ['Justo en el estribillo', 'Pies en el balcón, sube la música y la plaza se cae. Así se entra a un salón.']
      : d < 0 ? [`Ha llegado ${Math.abs(d).toFixed(1).replace('.', ',')} s antes`, 'Y se ha quedado saludando sin música. En una boda son los segundos en que los novios no saben dónde mirar.'] : [`Ha llegado ${d.toFixed(1).replace('.', ',')} s tarde`, 'El mejor momento ha sonado para una puerta cerrada.'];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#1D4E89" titulo="Que llegue con el estribillo" pegada
      figura={
        <div className="relative w-full overflow-hidden h-72 sm:h-[32rem] lg:h-[42rem]">
          <div className="absolute left-0 bottom-0 w-full" style={{ aspectRatio: '1100 / 931', minHeight: '100%' }}>
            <img src="/images/blog/guias/djvit-plaza.jpg" alt="Plaza de la Virgen Blanca de Vitoria con gente en los balcones y la torre de San Miguel al fondo" className="absolute inset-0 w-full h-full object-cover" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden><path d="M49.5 24 L 16 41" stroke="#1F2937" strokeWidth=".35" /></svg>
            <img src="/images/blog/guias/djvit-celedon.webp" alt="Celedón, un muñeco con blusa azul y paraguas" data-p={p.toFixed(2)} className="absolute" style={{ width: '15%', left: `${49.5 - 33.5 * p}%`, top: `${24 + 17 * p}%`, transform: `translateX(-50%) scale(${.22 + .78 * p ** 1.3})`, transformOrigin: '50% 0' }} />
          </div>
          {fase === 'vuela' && <div className="absolute inset-x-0 bottom-0 h-4" style={{ background: 'rgba(255,255,255,.6)' }}><div className="h-full" style={{ width: `${Math.min(100, t / ESTRIBILLO * 100)}%`, background: '#FFD84D' }} /></div>}
        </div>}
      creditos={<>Plaza: {enlace('https://commons.wikimedia.org/wiki/File:2023_fiestas_de_vitoria_01.jpg', 'Centenoyespelta')}. Celedón: {enlace('https://commons.wikimedia.org/wiki/File:Zeledon_jaitsiera.jpg', 'Earanazmur')}. Las dos en Wikimedia Commons, CC BY-SA 4.0, recortadas y juntadas por nosotros. Gente de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')} y música de {enlace('https://freesound.org/people/szegvari/sounds/607307/', 'szegvari')} en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Celedón baja de la torre colgado de un paraguas. Suelta cuerda y frena para que llegue al balcón a tiempo.</p>
      <div className="mt-5">
        {fase === 'vuela' ? <button type="button" aria-pressed={suelta} onClick={cuerda} className="flex items-center justify-center gap-2 w-full sm:w-80 px-6 py-5 text-2xl font-black touch-manipulation select-none" style={suelta ? { background: '#fff', color: '#1D4E89' } : am}>{suelta ? <><Pause aria-hidden /> Frena</> : <><ArrowDown aria-hidden /> Suelta cuerda</>}</button>
          : <div className="flex flex-wrap gap-3"><button type="button" onClick={() => void empieza()} className="flex items-center gap-2 px-6 py-5 text-xl font-black" style={am}>{fase === 'fin' ? <><RotateCcw aria-hidden /> Otra bajada</> : <><Play aria-hidden /> Empezar</>}</button>
            {fase === 'fin' && suena && <button type="button" onClick={callar} className="px-5 py-5 text-lg font-black" style={{ background: '#fff', color: '#1D4E89' }}>Parar la música</button>}</div>}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
