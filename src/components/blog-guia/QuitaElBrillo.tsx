import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Thermometer } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const ZONAS = [{ que: 'Frente', x: 37, y: 31, t: 30 }, { que: 'Nariz', x: 30, y: 67, t: 17 }, { que: 'Mejilla', x: 52, y: 64, t: 23 }, { que: 'Barbilla', x: 37, y: 94, t: 17 }];
const DURA = 20, LIMITE = 75;
type Fase = 'nada' | 'juega' | 'bien' | 'mal';

/** Una tarde de calor en la costa: el brillo sale solo y se quita con papel secante, sin pasarse. */
export default function QuitaElBrillo({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'quita_brillo');
  const [fase, setFase] = useState<Fase>('nada');
  const [grados, setGrados] = useState(30);
  const [brillo, setBrillo] = useState([8, 8, 8, 8]);
  const [queda, setQueda] = useState(DURA);
  const [papel, setPapel] = useState(0);
  const calor = useRef(grados); calor.current = grados;
  const fin = fase === 'bien' || fase === 'mal';
  useEffect(() => {
    if (fase !== 'juega') return;
    const id = setInterval(() => {
      setQueda(q => q - .25);
      setBrillo(b => b.map((v, i) => Math.min(100, v + (.45 + (calor.current - 20) * .16) * [1.35, 1.15, .8, .95][i] * (.6 + Math.random() * .8))));
    }, 250);
    return () => clearInterval(id);
  }, [fase]);
  useEffect(() => { if (fase !== 'juega') return; if (brillo.some(v => v >= 100)) setFase('mal'); else if (queda <= 0) setFase('bien'); }, [brillo, queda, fase]);

  const empieza = () => { setBrillo([8, 8, 8, 8]); setQueda(DURA); setPapel(0); setFase('juega'); };
  const seca = (i: number) => { if (fase !== 'juega') return; sonar('/sounds/guias/brocha.mp3'); setPapel(p => p + 1); setBrillo(b => b.map((v, k) => (k === i ? Math.max(5, v - 62) : v))); };
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#9D174D" titulo="Quita el brillo" pegada
      figura={
        <div className="relative w-full overflow-hidden h-80 sm:h-[34rem] lg:h-[44rem]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full" style={{ aspectRatio: '1000 / 1118', minWidth: '100%' }}>
            <img src="/images/blog/guias/maqtor-cara.jpg" alt="Primer plano de una mujer maquillada mirando a la cámara" className="absolute inset-0 w-full h-full object-cover" />
            {ZONAS.map((z, i) => (
              <button key={z.que} type="button" onClick={() => seca(i)} aria-label={`Secar ${z.que.toLowerCase()}, brillo ${Math.round(brillo[i])} de 100`} className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 touch-manipulation" style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.t}%`, aspectRatio: z.que === 'Frente' ? '1.5' : '1' }}>
                <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(255,250,235,.95), rgba(255,240,215,.5) 45%, transparent)', opacity: brillo[i] / 105, mixBlendMode: 'screen' }} />
                {brillo[i] > LIMITE && fase === 'juega' && <span aria-hidden className="absolute inset-[8%] rounded-full border-4" style={{ borderColor: '#FFD84D' }} />}
              </button>
            ))}
          </div>
          {fase === 'juega' && <p className="absolute left-3 bottom-3 px-3 py-1 text-2xl font-black tabular-nums" style={am}>{Math.ceil(queda)} s</p>}
        </div>}
      creditos={<>Foto: {enlace('https://www.pexels.com/photo/close-up-photo-of-woman-s-beautiful-face-2661255/', 'Pexels')}. Brocha de {enlace('https://freesound.org/s/575858/', 'tea333')} en Freesound. El brillo lo hemos añadido nosotros.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Aguanta veinte segundos de boda en la playa. Toca la zona que brille, antes de que se pase.</p>
      <label htmlFor="calor" className="flex items-center gap-2 mt-4 text-base font-black"><Thermometer aria-hidden /> {grados} grados</label>
      <input id="calor" type="range" min={20} max={38} value={grados} onChange={e => setGrados(+e.target.value)} className="w-full h-9 accent-[#FFD84D]" />
      {fase !== 'juega' && <button type="button" onClick={empieza} className="self-start flex items-center gap-2 mt-3 px-6 py-5 text-xl font-black" style={am}>{fin ? <><RotateCcw aria-hidden /> Otra vez</> : <><Play aria-hidden /> Salir a la playa</>}</button>}
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{fase === 'nada' ? 'Recién maquillada' : fase === 'juega' ? `${papel} ${papel === 1 ? 'papel gastado' : 'papeles gastados'}` : fase === 'bien' ? `Lo has conseguido con ${papel}` : 'Ya sale en la foto'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fase === 'nada' ? 'Más grados, más trabajo.' : fase === 'juega' ? 'Frente y nariz van siempre por delante.' : fase === 'bien' ? (papel > 12 ? 'Son muchos toques. Con cada uno se va algo de base: espera a que brille de verdad.' : 'Pocos toques y solo donde hacía falta. Así se hace también en persona.') : 'Cuando brilla tanto, el papel no basta: papel primero y una pizca de polvo después.'}</p>
      </div>
    </MarcoLibre>
  );
}
