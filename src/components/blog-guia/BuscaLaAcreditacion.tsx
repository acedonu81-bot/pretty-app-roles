import { useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const GENTE = [['Abelleira', 'Uxía'], ['Barreiro', 'Xoán'], ['Carballo', 'Iria'], ['Castro', 'Antón'], ['Domínguez', 'Sabela'], ['Ferreiro', 'Brais'], ['Lago', 'Noa'], ['Mosquera', 'Roi'], ['Outeiro', 'Antía'], ['Pazos', 'Martiño'], ['Seoane', 'Lúa'], ['Varela', 'Breogán']];
const POR_RONDA = 5;
const baraja = <T,>(xs: T[]) => xs.map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
type Fase = 'nada' | 'juega' | 'pausa' | 'fin';

/** La mesa de acreditaciones de un congreso: buscas cinco nombres con las tarjetas revueltas y cinco por apellido. */
export default function BuscaLaAcreditacion({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'busca_acreditacion');
  const [fase, setFase] = useState<Fase>('nada');
  const [ronda, setRonda] = useState(0);
  const [mesa, setMesa] = useState(() => GENTE.map((_, i) => i));
  const [cola, setCola] = useState<number[]>([]);
  const [fallo, setFallo] = useState<number | null>(null);
  const [media, setMedia] = useState([0, 0]);
  const t0 = useRef(0);

  const empieza = (r: number) => {
    setRonda(r); setMesa(r ? GENTE.map((_, i) => i) : baraja(GENTE.map((_, i) => i))); setCola(baraja(GENTE.map((_, i) => i)).slice(0, POR_RONDA)); setFallo(null); setFase('juega');
    t0.current = performance.now();
    sonar('/sounds/guias/cola-gente.mp3', { bucle: true, volumen: .5 });
  };
  const coge = (i: number) => {
    if (fase !== 'juega') return;
    if (i !== cola[0]) { setFallo(i); return; }
    setFallo(null); sonar('/sounds/guias/contador.mp3', { solo: false });
    if (cola.length > 1) { setCola(cola.slice(1)); return; }
    const m = (performance.now() - t0.current) / 1000 / POR_RONDA;
    setMedia(x => ronda ? [x[0], m] : [m, 0]); setCola([]); setFase(ronda ? 'fin' : 'pausa');
  };
  const seg = (x: number) => x.toFixed(1).replace('.', ','), minutos = (x: number) => Math.max(1, Math.round(x * 200 / 60));
  const quien = cola.length ? GENTE[cola[0]] : null, am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#1E3A5F" titulo="Busca la acreditación"
      figura={
        <div className="relative w-full lg:h-[44rem] overflow-hidden">
          <img src="/images/blog/guias/azsan-mesa.jpg" alt="Mesa con acreditaciones y cordones negros antes de un congreso" className="absolute inset-0 w-full h-full object-cover" />
          <div className="relative p-3 sm:p-8 lg:h-full flex flex-col justify-center">
            <p aria-live="polite" className="px-4 py-3 mb-3 text-xl sm:text-3xl font-black min-h-[4.5rem] sm:min-h-[5rem] flex items-center" style={am}>{quien ? `«Hola, soy ${quien[1]} ${quien[0]}»` : fase === 'nada' ? 'Hay cola en la puerta' : 'No queda nadie en la cola'}</p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {mesa.map(i => <button key={i} type="button" onClick={() => coge(i)} disabled={fase !== 'juega'} className="bg-white text-left px-2 sm:px-4 py-3 sm:py-5 min-w-0" style={{ color: '#1E3A5F', borderTop: '6px solid #1E3A5F', outline: fallo === i ? '4px solid #DC2626' : undefined }}>
                <span className="block text-base sm:text-2xl font-black truncate">{GENTE[i][0]}</span><span className="block text-sm sm:text-lg">{GENTE[i][1]}</span>
              </button>)}
            </div>
          </div>
        </div>}
      creditos={<>Nombres inventados. Doscientas personas y una sola mesa, sin contar saludos ni firmas. Foto: {enlace('https://www.pexels.com/photo/id-s-on-the-table-7648020/', 'Pexels')}. Sonidos de {enlace('https://freesound.org/people/BeeProductive/sounds/377311/', 'BeeProductive')} y {enlace('https://freesound.org/s/664698/', 'revdrmr')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Cada persona dice su nombre y tú le das su tarjeta. Primero, revueltas. Después, por apellido.</p>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        {fase === 'nada' && <p className="text-2xl sm:text-4xl font-black" style={{ color: '#FFD84D' }}>Cinco y cinco</p>}
        {fase === 'juega' && <p className="text-2xl sm:text-4xl font-black" style={{ color: '#FFD84D' }}>{ronda ? 'Por apellido' : 'Revueltas'}: quedan {cola.length}</p>}
        {(fase === 'pausa' || fase === 'fin') && <div className="grid grid-cols-2 gap-4">
          <p><span className="block text-5xl sm:text-7xl font-black leading-none tabular-nums" style={{ color: '#FFD84D' }}>{seg(media[0])} s</span><span className="block text-lg font-bold mt-2">revueltas. Con 200 personas, {minutos(media[0])} min de cola.</span></p>
          {fase === 'fin' && <p><span className="block text-5xl sm:text-7xl font-black leading-none tabular-nums" style={{ color: '#FFD84D' }}>{seg(media[1])} s</span><span className="block text-lg font-bold mt-2">por apellido. {minutos(media[1])} min.</span></p>}
        </div>}
        {fase === 'fin' && <p className="text-lg font-bold leading-snug mt-3">{media[1] < media[0] ? 'Ordenarlas cuesta veinte minutos la tarde antes. Se pagan solos en la puerta.' : 'Esta vez te ha salido mejor el lío. Con doce se puede; con doscientas, no.'}</p>}
      </div>
      {fase !== 'juega' && <button type="button" onClick={() => empieza(fase === 'pausa' ? 1 : 0)} className="self-start flex items-center gap-2 px-6 py-4 mt-3 text-xl font-black" style={am}>{fase === 'fin' ? <><RotateCcw aria-hidden /> Otra mañana</> : <><Play aria-hidden /> {fase === 'nada' ? 'Abrir la puerta' : 'Ahora, ordenadas'}</>}</button>}
    </MarcoLibre>
  );
}
