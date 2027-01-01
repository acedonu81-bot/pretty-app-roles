import { useEffect, useRef, useState } from 'react';
import { Hand, Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Fase = 'nada' | 'espera' | 'ya' | 'fin';
const PIDE = ['¿Me pones Paquito?', '¿Tienes algo que conozca la gente?', 'Mi mujer cumple años. Casi.', '¿Me dejas el micro un segundo?', 'Ponla otra vez, que no estaba.'];
const DICE = ['«Apuntada. Te miro cuando suene.»', '«La siguiente la conoces seguro.»', '«¿A las doce en punto? Hecho.»', '«Claro. Dime qué vas a decir.»', '«En una hora vuelve, y mejor.»'];

/** Un duelo en el desierto de Tabernas: cuando suena la campana, contestas al cuñado antes de que llegue a la mesa. */
export default function ElDuelo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'el_duelo');
  const [fase, setFase] = useState<Fase>('nada');
  const [ronda, setRonda] = useState(0);
  const [ms, setMs] = useState(0);
  const [gana, setGana] = useState(0);
  const el = useRef(0), t0 = useRef(0), reloj = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(reloj.current), []);
  const acaba = (m: number) => {
    clearTimeout(reloj.current); setMs(m); setFase('fin'); callar();
    if (m > 0 && m < el.current) { setGana(g => g + 1); sonar('/sounds/guias/disco-movil.mp3', { desde: 4, volumen: .8 }); reloj.current = setTimeout(callar, 7000); } else sonar('/sounds/guias/risa-grande.mp3');
  };
  const empieza = () => {
    if (fase === 'fin') setRonda(r => r + 1);
    el.current = 430 + Math.random() * 330; setFase('espera');
    sonar('/sounds/guias/duelo-oeste.mp3');
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => {
      callar(); sonar('/sounds/guias/duelo-campana.mp3'); t0.current = performance.now(); setFase('ya');
      reloj.current = setTimeout(() => acaba(9999), 1600);
    }, 2200 + Math.random() * 4200);
  };
  const saca = () => { if (fase === 'espera') acaba(-1); else if (fase === 'ya') acaba(performance.now() - t0.current); };
  const i = ronda % PIDE.length, gano = ms > 0 && ms < el.current, seg = (x: number) => (x / 1000).toFixed(2).replace('.', ',');
  const dice = fase === 'nada' ? ['Tú eres el del sombrero', 'Él viene a pedirte una canción. No contestes hasta que suene la campana.']
    : fase === 'espera' ? ['Quieto', 'Espera a la campana.'] : fase === 'ya' ? ['¡Ya!', '']
      : ms < 0 ? ['Te has adelantado', 'Le has dicho que no antes de que preguntara. En una boda eso sienta fatal.']
        : gano ? [`${seg(ms)} segundos`, `Él, ${seg(el.current)}. Le contestas ${DICE[i]} Y se va tan contento.`]
          : [ms > 9000 ? 'Ni te has movido' : `${seg(ms)} segundos`, `Él, ${seg(el.current)}. Ya está detrás de la mesa, tocando los botones.`];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#78350F" titulo="Duelo en la cabina" pegada
      figura={
        <div className="relative w-full overflow-hidden h-[21rem] sm:h-[34rem] lg:h-[46rem]" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/djalm-duelo.jpg" alt="Dos vaqueros frente a frente en un duelo de un poblado del Oeste de Almería" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 4%' }} />
          {fase === 'ya' && <div aria-hidden className="absolute inset-0" style={{ boxShadow: 'inset 0 0 0 14px #FFD84D' }} />}
          {(fase === 'ya' || (fase === 'fin' && ms > 0)) && <p className="absolute left-3 sm:left-8 top-4 sm:top-10 max-w-[45%] px-4 py-3 text-lg sm:text-3xl font-black" style={{ background: '#fff', color: '#78350F' }}>{PIDE[i]}</p>}
          {gana > 0 && <p className="absolute right-0 bottom-0 px-4 py-2 text-lg sm:text-2xl font-black" style={am}>{gana} {gana === 1 ? 'duelo ganado' : 'duelos ganados'}</p>}
        </div>}
      creditos={<>Foto: {enlace('https://commons.wikimedia.org/wiki/File:Duel_-_Fort_Bravo_Texas_Hollywood,_Almería.jpg', 'Gabriel Villena Fernández')} (CC BY-SA 2.0), en Fort Bravo, Tabernas. Sonidos de Freesound (CC0): guitarra de {enlace('https://freesound.org/s/588572/', 'danlucaz')}, campana de {enlace('https://freesound.org/s/553299/', 'donStevo')} y música de {enlace('https://freesound.org/people/szegvari/sounds/607307/', 'szegvari')}. Risas de {enlace('https://freesound.org/people/craigsmith/sounds/480754/', 'craigsmith')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En Tabernas se rodaban películas del Oeste. Aquí el duelo es con el cuñado.</p>
      <div className="mt-5">
        {fase === 'espera' || fase === 'ya' ? <button key="contesta" type="button" onPointerDown={saca} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); saca(); } }} className="w-full flex items-center justify-center gap-3 py-8 text-3xl font-black select-none touch-manipulation" style={fase === 'ya' ? am : { background: '#fff', color: '#78350F' }}><Hand aria-hidden /> Contestar</button>
          : <button key="empieza" type="button" onClick={empieza} className="w-full flex items-center justify-center gap-3 py-8 text-3xl font-black" style={am}>{fase === 'nada' ? <><Play aria-hidden /> Empezar</> : <><RotateCcw aria-hidden /> Otro duelo</>}</button>}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-4xl sm:text-6xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
