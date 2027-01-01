import { useState } from 'react';
import { ArrowDown, ArrowUp, MessageCircleQuestion, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Donde = 'norte' | 'sur' | 'pregunta';
const INVITADOS: { quien: string; pone: string; es: Donde; d: string }[] = [
  { quien: 'La tía Carmen', pone: '«Llego a Los Rodeos a las 11:20»', es: 'norte', d: 'Los Rodeos es el nombre de siempre del aeropuerto del norte.' },
  { quien: 'Los amigos de Bilbao', pone: 'Tarjeta de embarque: TFS', es: 'sur', d: 'La S de TFS es de sur.' },
  { quien: 'El padrino', pone: '«Aterrizo en Tenerife a las cinco»', es: 'pregunta', d: 'Tenerife, sí. ¿Cuál? Eso se pregunta hoy, no el viernes.' },
  { quien: 'La prima de Madrid', pone: 'Tarjeta de embarque: TFN', es: 'norte', d: 'La N de TFN es de norte.' },
  { quien: 'La familia de Mánchester', pone: '«Reina Sofía airport, 14:05»', es: 'sur', d: 'Así se llamaba el del sur, y mucha gente sigue diciéndolo.' },
  { quien: 'El que lleva los anillos', pone: '«Ya he aterrizado!!» y nada más', es: 'pregunta', d: 'Que mande la ubicación. Y que no se mueva de ahí.' },
];
const NOMBRE = { norte: 'Norte', sur: 'Sur', pregunta: 'Preguntar' };

/** Seis invitados aterrizan en Tenerife y hay que decidir a qué aeropuerto se va a buscarlos. */
export default function DosAeropuertos({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'dos_aeropuertos');
  const [i, setI] = useState(0);
  const [dicho, setDicho] = useState<Donde | null>(null);
  const [mal, setMal] = useState(0);
  const q = INVITADOS[i], fin = i >= INVITADOS.length;

  const arriba = () => zona.current?.scrollIntoView({ block: 'start' });
  const elige = (d: Donde) => {
    setDicho(d); arriba();
    const viaje = d !== q.es && d !== 'pregunta';
    if (viaje) setMal(m => m + 1);
    sonar(viaje ? '/sounds/guias/movil-vibra.mp3' : '/sounds/guias/avion-pasa.mp3', { desde: viaje ? 0 : 1 });
  };
  const sigue = () => { setI(i + 1); setDicho(null); arriba(); };
  const bien = dicho === q?.es, am = { background: '#FFD84D', color: '#161412' };
  const boton = (d: Donde, icono: React.ReactNode) => <button key={`${i}${d}`} type="button" onClick={() => elige(d)} className="flex items-center justify-center gap-1.5 px-3 sm:px-5 py-4 text-lg sm:text-xl font-black" style={d === 'pregunta' ? { background: '#fff', color: '#155E75' } : am}>{icono} {NOMBRE[d]}</button>;
  return (
    <MarcoLibre zona={zona} color="#155E75" titulo="¿A cuál vas a buscarlos?" pegada
      figura={
        <div className="relative overflow-hidden h-64 sm:h-[30rem] lg:h-[46rem]" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/djten-vuelo.jpg" alt="Un avión a punto de aterrizar en Tenerife Norte, con las montañas de Anaga detrás" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 45%' }} />
          {!fin && <div key={i} className="absolute inset-x-3 bottom-3 sm:inset-x-8 sm:bottom-8 px-4 py-3 sm:p-6 flex gap-4 items-center justify-between" style={{ background: '#fff', color: '#161412' }}>
            <div className="min-w-0"><p className="text-sm sm:text-lg font-bold">{i + 1} de 6 · {q.quien}</p><p className="text-xl sm:text-3xl font-black leading-tight">{q.pone}</p></div>
            {dicho && <p className="text-lg sm:text-3xl font-black shrink-0" style={{ color: q.es === 'pregunta' ? '#B45309' : '#155E75' }}>{q.es === 'pregunta' ? '¿?' : q.es === 'norte' ? 'TFN' : 'TFS'}</p>}
          </div>}
        </div>}
      creditos={<>Invitados inventados. Distancia de aeropuerto a aeropuerto según {enlace('https://www.openstreetmap.org/', 'OpenStreetMap')}, sin tráfico. Foto de {enlace('https://commons.wikimedia.org/wiki/File:Aterrizaje_Aeropuerto_de_Tenerife_Norte.jpg', 'Amarbelo')} (CC BY-SA 4.0). Avión de {enlace('https://freesound.org/people/tubbers/sounds/211870/', 'tubbers')}, en Freesound (CC0).</>}>
      {!fin && !dicho && <><p className="text-lg sm:text-xl leading-snug mt-3">Los dos aeropuertos están a 72 kilómetros. Decide con lo que te han escrito.</p>
        <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-2 mt-4">{boton('norte', <ArrowUp aria-hidden />)}{boton('sur', <ArrowDown aria-hidden />)}{boton('pregunta', <MessageCircleQuestion aria-hidden />)}</div></>}
      <div aria-live="polite" className={dicho || fin ? 'min-h-[9rem] mt-4' : ''}>
        {dicho && <><p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{bien ? (q.es === 'pregunta' ? 'Bien preguntado' : 'Ahí está') : dicho === 'pregunta' ? 'No hacía falta' : 'Allí no hay nadie'}</p>
          <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{q.d}{!bien && dicho !== 'pregunta' && ' Una hora de coche más.'}</p></>}
        {fin && <><p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{mal ? `${mal * 72} kilómetros de más` : 'Ningún viaje en balde'}</p>
          <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{mal ? `Y ${mal === 1 ? 'algo más de una hora' : `unas ${mal} horas`} de coche, el día antes de la boda.` : 'Haz lo mismo con el DJ si viene de fuera: aeropuerto, número de vuelo y quién lo recoge.'}</p></>}
      </div>
      {(dicho || fin) && <button type="button" onClick={fin ? () => { setI(0); setMal(0); } : sigue} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={am}>{fin ? <><RotateCcw aria-hidden /> Otra vez</> : i === 5 ? 'Ver cómo ha ido' : 'El siguiente'}</button>}
    </MarcoLibre>
  );
}
