import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PREGUNTAS = ['¿Cuánto cobras?', '¿Qué equipo traes?', '¿Y si te pones malo?', '¿A qué hora llegas?', '¿Y si piden otra cosa?', '¿Me lo mandas por escrito?'];
const DJS = [
  { dice: ['Menos que los otros dos. En mano.', '¿El local no tiene altavoces?', 'Nunca me ha pasado.', 'Cuando acabe la cena.', 'Yo pincho lo mío.', 'No hace falta, fíate.'],
    sonido: 'grillos', t: 'Llegó a las once sin altavoces', d: 'Salió más barato hasta que hubo que buscar un equipo a esa hora. Lo habría dicho él mismo: bastaba con preguntar qué trae.' },
  { dice: ['Algo más. Va todo y una hora extra si la queréis.', 'Dos altavoces, luces y un cable de sobra de cada.', 'Va Nuria, que ya tiene vuestra lista.', 'Dos horas antes, para probar.', 'Pongo tres seguidas y vuelvo.', 'Hoy mismo.'],
    sonido: 'gente-vitorea', t: 'Nadie habló del DJ en toda la noche', d: 'Estaban bailando. Es la mejor crítica que se puede tener en este oficio.' },
  { dice: ['Entre uno y otro.', 'Altavoces buenos. Luces no llevo.', 'Buscaría a alguien esa tarde.', 'Una hora antes.', 'Lo que pidáis, siempre.', 'Sí, recuérdamelo.'],
    sonido: 'risa-floja', t: 'Sonó bien y se vio regular', d: 'Bailasteis con los fluorescentes puestos. Y cada canción, de una boda distinta. No es mala elección si sabes lo que falta.' },
];
const FOTOS = [['contdj-a', 'Manos en una mesa de mezclas, en blanco y negro'], ['contdj-b', 'Manos con pulsera en una controladora, con luz rosa'], ['contdj-c', 'Un plato y una mesa de mezclas con luz naranja']];
const baraja = () => [0, 1, 2].map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/** Tres DJs y solo tres preguntas: lees lo que contestan, eliges y ves cómo fue la noche. */
export default function TresDJs({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'tres_djs');
  const [orden, setOrden] = useState([0, 1, 2]);
  const [hechas, setHechas] = useState<number[]>([]);
  const [elegido, setElegido] = useState<number | null>(null);
  const listas = hechas.length === 3;
  const am = { background: '#FFD84D', color: '#161412' };
  const pregunta = (i: number) => { if (!hechas.length) setOrden(baraja()); setHechas(h => [...h, i]); sonar('/sounds/guias/mensaje-llega.mp3'); };
  const elige = (k: number) => { setElegido(k); sonar(`/sounds/guias/${DJS[orden[k]].sonido}.mp3`); };
  const fin = elegido !== null ? DJS[orden[elegido]] : null;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#9A3412', color: '#fff' }}>
      <div className="max-w-[100rem] mx-auto px-4 sm:px-8 lg:px-14 py-8 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Tres DJs, tres preguntas</h2>
        <p className="text-lg sm:text-2xl leading-snug mt-2 max-w-3xl">{listas ? 'Ya no puedes preguntar más. Quédate con uno.' : `Los tres tienen libre tu fecha. ${hechas.length === 2 ? 'Te queda una pregunta: que sea buena.' : `Te quedan ${3 - hechas.length} preguntas: elígelas bien.`}`}</p>
        {!listas && <div className="flex flex-wrap gap-2 mt-4">{PREGUNTAS.map((p, i) => <button key={p} type="button" disabled={hechas.includes(i)} onClick={() => pregunta(i)} className="px-3 sm:px-4 py-2.5 sm:py-3 text-base sm:text-lg font-black disabled:opacity-40" style={am}>{p}</button>)}</div>}
        {fin && <div aria-live="polite" className="mt-5 max-w-4xl">
          <p className="text-3xl sm:text-6xl font-black leading-tight" style={{ color: '#FFD84D' }}>{fin.t}</p>
          <p className="text-lg sm:text-2xl leading-snug font-bold mt-2">{fin.d}</p>
          <button type="button" onClick={() => { setHechas([]); setElegido(null); }} className="flex items-center gap-2 px-6 py-4 mt-4 text-xl font-black" style={am}><RotateCcw aria-hidden /> Con otras preguntas</button>
        </div>}
        <ul className="grid lg:grid-cols-3 gap-4 lg:gap-6 mt-6">{FOTOS.map(([src, alt], k) => (
          <li key={src} className="flex lg:flex-col" style={{ background: '#fff', color: '#161412', opacity: fin && elegido !== k ? .55 : 1 }}>
            <img src={`/images/blog/guias/${src}.jpg`} alt={alt} className="w-[34%] lg:w-full lg:h-72 object-cover shrink-0" />
            <div className="flex-1 min-w-0 p-3 sm:p-5 min-h-[8rem] lg:min-h-[19rem] flex flex-col">
              {!hechas.length && <p className="text-lg lg:text-2xl font-bold leading-snug">Esperando tu pregunta.</p>}
              <ul className="space-y-2">{hechas.map(h => <li key={h} className="text-base sm:text-xl leading-snug"><span className="block text-sm sm:text-base" style={{ color: '#9A3412' }}>{PREGUNTAS[h]}</span><b>{DJS[orden[k]].dice[h]}</b></li>)}</ul>
              {listas && !fin && <button type="button" onClick={() => elige(k)} className="mt-auto self-start px-4 py-3 text-lg font-black" style={{ background: '#9A3412', color: '#fff' }}>Me quedo con este</button>}
            </div>
          </li>))}</ul>
        <p className="text-xs leading-relaxed mt-5">Los tres DJs y sus respuestas son inventados, y cambian de foto cada vez. Las manos no tienen culpa: fotos de Pexels ({enlace('https://www.pexels.com/photo/dj-mixing-console-in-action-at-event-41019466/', '1')}, {enlace('https://www.pexels.com/photo/close-up-of-dj-using-a-console-18819040/', '2')}, {enlace('https://www.pexels.com/photo/person-playing-dj-mixer-2111016/', '3')}). En Freesound (CC0), avisos de Froey_, risas de {enlace('https://freesound.org/people/craigsmith/sounds/480754/', 'craigsmith')}, público de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')} y grillos.</p>
      </div>
    </section>
  );
}
