import { useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useSonidos } from './useSonidos';

const BANDAS = [{ hz: 125, n: '125' }, { hz: 250, n: '250' }, { hz: 500, n: '500' }, { hz: 1000, n: '1k' }, { hz: 1600, n: '1,6k' }, { hz: 2500, n: '2,5k' }, { hz: 6300, n: '6,3k' }];
/** Tres acoples de una misma grabación real, con la frecuencia medida en el archivo. */
const PITIDOS = [
  { src: '/sounds/guias/acople-2400.mp3', hz: 2500, medido: '2.412 Hz', pista: 'Es agudo, de los que hacen taparse los oídos.' },
  { src: '/sounds/guias/acople-250.mp3', hz: 250, medido: '250 Hz', pista: 'Es un zumbido grave, casi una nota de contrabajo.' },
  { src: '/sounds/guias/acople-1600.mp3', hz: 1600, medido: '1.650 Hz', pista: 'Ni grave ni agudo: a media altura, donde está la voz.' },
];
const planos = () => BANDAS.map(() => 0);

export default function CazaElPitido({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'caza_el_pitido');
  const [n, setN] = useState(0);
  const [db, setDb] = useState(planos);
  const [pita, setPita] = useState(false);
  const [hecho, setHecho] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const p = PITIDOS[n];
  const tocadas = BANDAS.filter((b, i) => b.hz !== p.hz && db[i] <= -6).length;

  const pitar = (i = n) => { setAudio(sonar(PITIDOS[i].src, { bucle: true, volumen: 0.45 })); setPita(true); };
  const mover = (i: number, valor: number) => {
    setDb(db.map((x, k) => (k === i ? valor : x)));
    if (!pita || BANDAS[i].hz !== p.hz) return;
    if (audio) audio.volume = 0.45 * Math.pow(10, valor / 20);
    if (valor <= -9) { callar(); setPita(false); setHecho(true); }
  };
  const otro = () => { const s = (n + 1) % PITIDOS.length; setN(s); setDb(planos()); setHecho(false); pitar(s); };

  return (
    <section ref={zona} aria-labelledby="pieza" className="relative" style={{ background: '#C2410C', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid lg:grid-cols-[22rem_1fr] gap-6 lg:gap-16 items-center">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Está pitando. Quítalo.</h2>
          <p className="text-lg mt-3">El novio coge el micro, se pone delante del altavoz y pasa esto. Baja solo la barra que pita y deja las demás en su sitio.</p>
          <button type="button" onClick={() => { if (pita) { callar(); setPita(false); } else if (hecho) otro(); else pitar(); }} className="mt-5 inline-flex items-center gap-3 px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>
            {pita ? <><Square size={20} fill="currentColor" /> Callarlo un momento</> : <><Volume2 size={24} /> {hecho ? 'Otro pitido' : 'Que pite'}</>}
          </button>
          <p className="text-sm mt-2">Con auriculares, baja antes el volumen.</p>
        </div>
        <div className="pt-4 pb-3 px-2 sm:px-6" style={{ background: '#FFF7ED', color: '#161412' }}>
          <div className="grid grid-cols-7">{BANDAS.map((b, i) => (
            <label key={b.hz} className="flex flex-col items-center gap-2 text-sm sm:text-lg font-black">
              <span className="tabular-nums text-xs sm:text-sm font-bold" style={{ color: db[i] < 0 ? '#C2410C' : '#57534E' }}>{db[i]} dB</span>
              <input type="range" min={-12} max={0} step={1} value={db[i]} onChange={e => mover(i, Number(e.target.value))} aria-label={`${b.hz} hercios`}
                aria-valuetext={`${db[i]} decibelios`} className="h-48 sm:h-72 w-10 cursor-grab" style={{ writingMode: 'vertical-lr', direction: 'rtl', touchAction: 'none', accentColor: '#C2410C' }} />
              {b.n}
            </label>))}
          </div>
          <p className="text-center text-sm font-bold mt-3" style={{ color: '#57534E' }}>graves a la izquierda, agudos a la derecha (Hz)</p>
          <div className="min-h-[6.5rem] mt-4 pt-4 px-2 text-lg" aria-live="polite" style={{ borderTop: '2px solid #FED7AA' }}>
            {hecho ? <p><strong className="block text-2xl font-black">Cazado: {p.medido}.</strong>{tocadas === 0 ? 'Y sin tocar nada más, así la voz sigue sonando a persona.' : `Has bajado también ${tocadas} ${tocadas === 1 ? 'barra que no hacía falta' : 'barras que no hacían falta'}. La voz se queda más hueca.`}</p>
              : <p>{pita || tocadas ? p.pista : 'Aquí te digo cuál era cuando lo caces.'}</p>}
          </div>
        </div>
      </div>
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 text-xs">Acoples reales grabados por <a className="underline" href="https://freesound.org/people/JavierSerrat/sounds/470111/" target="_blank" rel="noopener noreferrer">JavierSerrat</a> (CC0). La frecuencia la hemos medido en la grabación.</p>
    </section>
  );
}
