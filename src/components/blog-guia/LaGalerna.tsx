import { useEffect, useRef, useState } from 'react';
import { DoorOpen, Play, RotateCcw, Thermometer, Wind } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Un segundo de juego son cinco minutos. La galerna tarda 20 minutos en bajar 12 grados. */
const MIN = 5, BAJA = 4, ENTRAN = 2;
type Fase = 'nada' | 'corre' | 'fin';

/** Cóctel con sol en La Concha: en algún momento entra la galerna y hay que meter a la gente a tiempo. */
export default function LaGalerna({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena, golpe } = useMezcla(articulo, 'la_galerna');
  const [fase, setFase] = useState<Fase>('nada');
  const [t, setT] = useState(0);
  const [aviso, setAviso] = useState<number | null>(null);
  const llega = useRef(8);

  const g = Math.max(0, Math.min(1, (t - llega.current) / BAJA));
  const grados = Math.round(27 - 12 * g), viento = Math.round(9 + 86 * g);
  useEffect(() => {
    if (fase !== 'corre') return;
    const t0 = performance.now();
    let roto = false;
    const id = setInterval(() => {
      const s = (performance.now() - t0) / 1000, k = Math.max(0, Math.min(1, (s - llega.current) / BAJA));
      setT(s); volumen('viento', .05 + .95 * k); volumen('gente', .8 * (1 - k));
      if (!roto && s > llega.current + 1.6) { roto = true; void golpe('/sounds/guias/galerna-racha.mp3', .9); }
      if (s > llega.current + BAJA + 1) setFase('fin');
    }, 80);
    return () => clearInterval(id);
  }, [fase, volumen, golpe]);
  useEffect(() => { if (!suena && fase === 'corre') setFase('nada'); }, [suena, fase]);

  const empieza = async () => {
    llega.current = 5 + Math.random() * 6; setT(0); setAviso(null);
    await poner([{ id: 'gente', src: '/sounds/guias/boda-charla.mp3', volumen: .8 }, { id: 'viento', src: '/sounds/guias/galerna-viento.mp3', volumen: .05 }]);
    setFase('corre');
  };
  const tarde = aviso === null ? 99 : aviso + ENTRAN - llega.current;
  const hora = (s: number) => { const m = 19 * 60 + Math.floor(s * MIN); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const dice = fase === 'nada' ? ['Cóctel con vistas', 'Hace sol y 27 grados. Mira el cielo, el termómetro y el viento. Cuando cambien, mete a todos dentro.']
    : fase === 'corre' ? (aviso !== null ? ['Están entrando', 'Ciento veinte personas tardan unos diez minutos.'] : g > 0 ? ['Está cambiando', 'El viento ya no es el mismo.'] : ['Todo tranquilo', 'Copas, fotos y manteles blancos.'])
      : aviso === null ? ['Ha volado todo', 'Manteles, copas y el altavoz pequeño. Nadie avisó y la gente entró corriendo.']
        : tarde < 0 ? ['Demasiado pronto', `Los metiste a las ${hora(aviso)} con sol. Han estado ${Math.max(1, Math.round(-tarde * MIN))} minutos mirando el mar por la ventana.`]
          : tarde < 3.3 ? ['Dentro y secos', 'Has esperado a verla y aun así te ha dado tiempo. El aperitivo ha durado lo que tenía que durar.']
            : ['Por los pelos', 'Los últimos han entrado con el viento encima y sin mantel. Cinco minutos antes y no pasa nada.'];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoPieza zona={zona} color="#155E75" foto="djsse-sol" alt="La bahía de La Concha con sol, vista desde arriba" pos="50% 60%" titulo="Que no te pille la galerna"
      sobre={<>
        <img src="/images/blog/guias/djsse-galerna.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 60%', opacity: g }} />
        <div data-llega={fase === 'corre' ? llega.current.toFixed(1) : ''} className="absolute left-0 bottom-0 flex text-xl sm:text-4xl font-black tabular-nums" style={{ background: '#fff', color: '#155E75' }}>
          <span className="px-3 sm:px-5 py-2">{hora(t)}</span><span className="px-3 sm:px-5 py-2 flex items-center gap-1" style={g > 0 ? am : undefined}><Thermometer aria-hidden /> {grados} ºC</span><span className="px-3 sm:px-5 py-2 flex items-center gap-1" style={g > 0 ? am : undefined}><Wind aria-hidden /> {viento} km/h</span>
        </div>
      </>}
      creditos={<>Una galerna fuerte baja 12 grados en 20 minutos, con rachas de casi 100 km/h, según {enlace('https://aemetblog.es/2018/04/20/la-galerna-del-cantabrico/', 'AEMET')}. Aquí cada segundo son cinco minutos. Fotos: {enlace('https://commons.wikimedia.org/wiki/File:Kontxa_bay.jpg', 'Kent Wang')} y {enlace('https://commons.wikimedia.org/wiki/File:Vista_de_San_Sebastián_desde_el_monte_Igueldo.jpg', 'Hmvg')} (CC BY-SA 4.0), en Wikimedia Commons, encajadas por nosotros; la segunda es de un día gris, no de una galerna. Viento de {enlace('https://freesound.org/s/656680/', 'Kinoton')} y {enlace('https://freesound.org/s/876000/', 'SignatureSoundsOrg')} (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Tus invitados están en la terraza. La galerna llega hoy, pero no sabes a qué hora.</p>
      <div className="mt-5">
        {fase === 'corre' ? <button type="button" disabled={aviso !== null} onClick={() => setAviso(t)} className="flex items-center gap-2 px-6 py-5 text-2xl font-black disabled:opacity-60" style={am}><DoorOpen aria-hidden /> Todos adentro</button>
          : <button type="button" onClick={() => void empieza()} className="flex items-center gap-2 px-6 py-5 text-2xl font-black" style={am}>{fase === 'fin' ? <><RotateCcw aria-hidden /> Otra tarde</> : <><Play aria-hidden /> Servir el cóctel</>}</button>}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      {suena && fase === 'fin' && <button type="button" onClick={callar} className="self-start underline font-bold text-lg">Parar el viento</button>}
    </MarcoPieza>
  );
}
