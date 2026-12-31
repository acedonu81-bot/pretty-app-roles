import { useCallback, useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

const PREMIOS = [
  { premio: 'El premio al mejor equipo del año es para…', nombre: 'Marta, de Contabilidad', espera: 3200, camino: 7000, donde: 'Viene de la mesa del fondo' },
  { premio: 'Y el premio a toda una vida en la casa es para…', nombre: 'Julián, del almacén', espera: 4600, camino: 10500, donde: 'Se para a abrazar a todo el mundo' },
  { premio: 'El premio al más puntual es para…', nombre: 'Lucía, de Recepción', espera: 2200, camino: 3200, donde: 'Estaba en la primera fila' },
];
const REDOBLE = '/sounds/guias/premio-redoble.mp3', MUSICA = '/sounds/guias/premio-musica.mp3', APLAUSO = '/sounds/guias/premio-aplauso.mp3';
type Fase = 'quieto' | 'redoble' | 'nombre' | 'anda' | 'fin';
const s = (ms: number) => (Math.abs(ms) / 1000).toFixed(1).replace('.', ',');
const entrada = (ms: number) => (ms < 0 ? 'Has puesto la música antes del nombre. Nadie sabe quién ha ganado.'
  : ms > 1500 ? `${s(ms)} segundos de silencio después del nombre. Con la sala llena se hacen eternos.` : 'La entrada, clavada.');
const corte = (ms: number) => (ms < -1200 ? 'La has cortado a mitad de camino y ha llegado oyéndose los zapatos.'
  : ms > 1800 ? 'Ya estaba en el micro y seguía sonando. Ha dado las gracias a gritos.' : 'Y el corte, justo al llegar al micro.');

/** Entrega de premios: música cuando dicen el nombre, silencio cuando llega al micro. Lo que hace el DJ en una gala. */
export default function LaMusicaDelPremio({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'musica_premio');
  const [ronda, setRonda] = useState(0);
  const [fase, setFase] = useState<Fase>('quieto');
  const [dicho, setDicho] = useState(false);
  const [avance, setAvance] = useState(0);
  const [resultado, setResultado] = useState<string[]>([]);
  const marcas = useRef({ inicio: 0, nombre: 0, musica: 0 });
  const p = PREMIOS[ronda % PREMIOS.length];

  const acabar = useCallback((cuando: number) => {
    const m = marcas.current;
    callar();
    setResultado([entrada(m.musica - m.nombre), corte(cuando - m.nombre - p.camino)]);
    setFase('fin');
  }, [callar, p.camino]);

  useEffect(() => {
    if (fase === 'quieto' || fase === 'fin') return;
    const id = setInterval(() => {
      const ya = performance.now(), m = marcas.current;
      if (!dicho && ya >= m.nombre) { setDicho(true); setFase(f => (f === 'redoble' ? 'nombre' : f)); sonar(APLAUSO, { solo: fase === 'redoble', volumen: 0.7 }); }
      setAvance(Math.max(0, Math.min(1, (ya - m.nombre) / p.camino)));
      if (ya > m.nombre + p.camino + 5000) { if (!m.musica) m.musica = ya; acabar(ya); }
    }, 60);
    return () => clearInterval(id);
  }, [fase, dicho, p.camino, sonar, acabar]);

  const empezar = (n: number) => {
    const ya = performance.now();
    marcas.current = { inicio: ya, nombre: ya + PREMIOS[n % PREMIOS.length].espera, musica: 0 };
    setRonda(n); setDicho(false); setAvance(0); setResultado([]); setFase('redoble');
    sonar(REDOBLE, { volumen: 0.8 });
  };
  const pulsar = () => {
    if (fase === 'quieto') return empezar(0);
    if (fase === 'fin') return empezar(ronda + 1);
    if (fase === 'anda') return acabar(performance.now());
    marcas.current.musica = performance.now();
    setFase('anda');
    sonar(MUSICA, { bucle: true, solo: fase === 'redoble', volumen: 0.9 });
  };
  const boton = { quieto: 'Que empiece la gala', redoble: 'Música', nombre: 'Música', anda: 'Cortar la música', fin: 'Otro premio' }[fase];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#065F46', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-48 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#022C22' }}>
          <img src="/images/blog/guias/premio-publico.jpg" alt="Foto antigua en blanco y negro de un público que aplaude de pie" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '40% 45%', filter: dicho && fase !== 'fin' ? 'none' : 'brightness(.6)' }} />
          {dicho && <p aria-hidden="true" className="absolute left-0 bottom-0 px-4 py-2 text-xl sm:text-3xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>¡{p.nombre}!</p>}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Dale tú a la música</h2>
          <p className="text-lg sm:text-xl leading-snug mt-2">Que entre cuando digan el nombre y se calle cuando llegue al micro.</p>
          <div className="mt-5 min-h-[9rem] sm:min-h-[11rem]" aria-live="polite">
            {fase === 'fin' ? resultado.map(r => <p key={r} className="text-xl sm:text-2xl font-black leading-snug mb-2" style={{ color: '#FFD84D' }}>{r}</p>)
              : fase !== 'quieto' && <>
                <p className="text-xl sm:text-2xl font-black leading-snug">«{p.premio}»</p>
                {dicho && <p className="text-xl sm:text-2xl font-black leading-snug mt-2" style={{ color: '#FFD84D' }}>¡{p.nombre}! <span className="block text-lg font-bold">{avance >= 1 ? 'Ya está en el micro.' : `${p.donde}.`}</span></p>}
              </>}
          </div>
          <div className="relative h-10" aria-hidden="true">
            <div className="absolute inset-x-0 top-4 h-2" style={{ background: 'rgba(255,255,255,.25)' }} />
            <div className="absolute left-0 top-4 h-2" style={{ width: `${avance * 100}%`, background: '#FFD84D' }} />
            <div className="absolute top-1.5 h-7 w-7 rounded-full" style={{ left: `calc(${avance * 100}% - ${avance * 28}px)`, background: '#fff', border: '5px solid #FFD84D' }} />
          </div>
          <p className="flex justify-between text-sm font-bold"><span>Su mesa</span><span>El micro</span></p>
          <button type="button" onClick={pulsar} className="mt-4 w-full sm:w-auto sm:self-start px-8 py-5 text-xl font-black touch-manipulation" style={{ background: fase === 'anda' ? '#FFD84D' : '#fff', color: '#161412' }}>{boton}</button>
          <p className="text-xs leading-relaxed mt-5">Sonidos de HoBoTrails, Dolfeus y jessepash en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:A_group_of_men,_women,_and_children_applaud_(12306718853).jpg" target="_blank" rel="noopener noreferrer">City of Boston Archives</a>, CC BY 2.0.</p>
        </div>
      </div>
    </section>
  );
}
