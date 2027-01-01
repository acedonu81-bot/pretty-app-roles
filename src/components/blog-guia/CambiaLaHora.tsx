import { useState } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const GENTE: { quien: string; hace: boolean; pasa: string }[] = [
  { quien: 'Catering', hace: true, pasa: 'Ha sacado el plato a las nueve. A las nueve y media está frío.' },
  { quien: 'DJ', hace: true, pasa: 'Ha empezado la música de cena con el director aún hablando.' },
  { quien: 'Autobús de vuelta', hace: true, pasa: 'Está en la puerta a las doce, con el motor encendido y el baile a medias.' },
  { quien: 'Dueño del local', hace: true, pasa: 'Cierra a la hora del contrato. La media hora de más la cobra, y cara.' },
  { quien: 'Camareros', hace: true, pasa: 'Acababan a la una. Se van a la una, o pagas la hora extra sin haberla hablado.' },
  { quien: 'Director', hace: true, pasa: 'Cree que tiene media hora más para el discurso. Y la usa.' },
  { quien: 'Fotógrafo', hace: true, pasa: 'Se iba tras los premios. Los premios ya no son cuando él pensaba.' },
  { quien: 'Imprenta', hace: false, pasa: 'Los menús no llevan hora. Aquí no hacía falta.' },
  { quien: 'Floristería', hace: false, pasa: 'Entrega por la mañana. Le da igual.' },
  { quien: 'El que hizo el logo', hace: false, pasa: 'No sabe ni qué día es la cena.' },
];
const FALTAN = GENTE.filter(g => g.hace).length;

/** La cena pasa de las nueve a las nueve y media: eliges a quién avisas y luego ves qué hace cada uno de los que no. */
export default function CambiaLaHora({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cambia_hora');
  const [si, setSi] = useState<string[]>([]);
  const [fin, setFin] = useState(false);
  const toca = (q: string) => { if (fin) return; setSi(s => s.includes(q) ? s.filter(x => x !== q) : [...s, q]); sonar('/sounds/guias/mensaje-sale.mp3'); };
  const olvidos = GENTE.filter(g => g.hace && !si.includes(g.quien)), sobran = GENTE.filter(g => !g.hace && si.includes(g.quien)).length;
  const am = { background: '#FFD84D', color: '#161412' };
  const acaba = () => { setFin(true); sonar(olvidos.length ? '/sounds/guias/movil-vibra.mp3' : '/sounds/guias/aplauso-oficina.mp3'); zona.current?.scrollIntoView({ block: 'start' }); };
  return (
    <MarcoLibre zona={zona} color="#14532D" titulo="La cena se retrasa media hora"
      figura={
        <div className="relative w-full overflow-hidden h-52 sm:h-96 lg:h-[46rem]">
          <img src="/images/blog/guias/orgpas-mesa.jpg" alt="Mesa redonda de gala puesta, con una sala llena de mesas detrás" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '40% 60%' }} />
          <p className="absolute left-0 bottom-0 px-4 py-2 text-4xl sm:text-7xl font-black tabular-nums" style={am}><s className="opacity-60">21:00</s> 21:30</p>
        </div>}
      creditos={<>Es un caso de ejemplo, con lo que suele pasar. Foto: {enlace('https://www.pexels.com/photo/elegant-banquet-table-setting-at-gala-event-29410666/', 'Pexels')}.</>}>
      {!fin ? <>
        <p className="text-lg sm:text-xl leading-snug mt-3">Son las once de la mañana del mismo día. Marca a quién avisas y dale a enviar.</p>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {GENTE.map(g => <button key={g.quien} type="button" aria-pressed={si.includes(g.quien)} onClick={() => toca(g.quien)} className="px-3 py-4 text-base sm:text-lg font-black text-left leading-tight" style={si.includes(g.quien) ? am : { background: '#fff', color: '#14532D' }}>{g.quien}</button>)}
        </div>
        <button type="button" onClick={acaba} disabled={!si.length} className="flex items-center justify-center gap-2 px-6 py-5 mt-4 text-2xl font-black disabled:opacity-50" style={am}><Send aria-hidden /> Enviar a {si.length}</button>
      </> : (
        <div aria-live="polite" className="mt-3">
          <p className="text-4xl sm:text-6xl font-black leading-tight" style={{ color: '#FFD84D' }}>{olvidos.length ? `Te faltan ${olvidos.length} de ${FALTAN}` : 'No falta nadie'}</p>
          {olvidos.length === 0 && <p className="text-xl font-bold leading-snug mt-2">{sobran ? 'Has avisado de más, y eso nunca ha estropeado una cena.' : 'Siete llamadas para mover media hora. Eso es organizar un evento.'}</p>}
          <ul className="mt-3">{olvidos.map(g => <li key={g.quien} className="py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,.35)' }}><b className="text-xl">{g.quien}</b><span className="block text-lg leading-snug">{g.pasa}</span></li>)}</ul>
          <button type="button" onClick={() => { setFin(false); setSi([]); }} className="flex items-center gap-2 px-6 py-4 mt-4 text-xl font-black" style={am}><RotateCcw aria-hidden /> Volver a las once</button>
        </div>)}
    </MarcoLibre>
  );
}
