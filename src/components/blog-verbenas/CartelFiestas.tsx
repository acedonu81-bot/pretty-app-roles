import { useEffect, useRef, useState } from 'react';
import { Rocket, Volume2, VolumeX, X } from 'lucide-react';
import { euros } from '@/data/tarifasDj';
import { TUREGANO, VERBENA } from '@/data/preciosDjFuentes';
import { logEvent } from '@/lib/track';

/**
 * El cartel de las fiestas (30 dic 2026): cinco noches y el dinero que Turégano
 * sacó a contrato en 2024. Cada actuación cuesta lo que pagó ese ayuntamiento.
 * - Vídeos: Mixkit 4026, 485, 4188 y 4152, los cuatro con «Free License».
 * - Sonidos: Freesound, todos CC0 (alorange, Vannipat, szegvari, Duesenbert, kyles).
 */
const ACTOS = [
  { id: 'disco', nombre: 'Disco móvil', corto: TUREGANO.discoMovil, precio: VERBENA.discoMovil, video: 'disco', sonido: 'disco',
    nota: 'Un DJ que anima. La noche más barata del programa, y la que más se repite.', ver: 'Un DJ pincha de noche al aire libre delante de mucha gente' },
  { id: 'macro', nombre: 'Macro disco', corto: `${euros(VERBENA.macroDisco)} €`, precio: VERBENA.macroDisco, video: 'macro', sonido: 'macro',
    nota: 'Más montaje, un DJ y dos animadores. Para la noche de los jóvenes.', ver: 'Escenario grande con pantalla encendida y la gente bailando delante' },
  { id: 'mixta', nombre: 'Orquesta y disco móvil', corto: TUREGANO.orquestaConDisco, precio: VERBENA.orquestaConDisco, video: 'orquesta', sonido: 'orquesta',
    nota: 'Primero la orquesta y después sigue el DJ, sin que se vacíe la plaza.', ver: 'Una cantante con su banda en un escenario con focos azules' },
  { id: 'grande', nombre: 'Orquesta grande', corto: TUREGANO.orquesta, precio: VERBENA.orquesta, video: 'orquesta', sonido: 'orquesta',
    nota: 'La noche grande. Se lleva más de la mitad del dinero de las fiestas.', ver: 'Una cantante con su banda en un escenario con focos azules' },
] as const;
type Acto = (typeof ACTOS)[number];
const NOCHES = ['Viernes', 'Sábado', 'Domingo', 'Lunes', 'Martes'];
const VIDEOS = ['disco', 'macro', 'orquesta', 'cohete'] as const;

export default function CartelFiestas({ articulo }: { articulo: string }) {
  const [cartel, setCartel] = useState<(Acto | null)[]>(NOCHES.map(() => null));
  const [ultimo, setUltimo] = useState<Acto | null>(null);
  const [cohete, setCohete] = useState(false);
  const [sonido, setSonido] = useState(true);
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const audios = useRef<Record<string, HTMLAudioElement>>({});
  const zona = useRef<HTMLElement>(null);
  const medido = useRef(false);

  const total = cartel.reduce((s, a) => s + (a?.precio ?? 0), 0);
  const libres = cartel.filter(a => !a).length;
  const queda = VERBENA.presupuesto - total;
  const escena = cohete ? 'cohete' : ultimo?.video ?? 'disco';

  const callar = () => Object.values(audios.current).forEach(a => a.pause());

  // Al salir de la pantalla se paran la música y el vídeo.
  useEffect(() => {
    const parar = () => { callar(); Object.values(videos.current).forEach(v => v?.pause()); };
    const obs = new IntersectionObserver(([e]) => { if (!e.isIntersecting) parar(); });
    if (zona.current) obs.observe(zona.current);
    return () => { obs.disconnect(); parar(); };
  }, []);

  const poner = (video: string, audio: string, conSonido = sonido) => {
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, 'blog_verbenas cartel'); }
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    Object.entries(videos.current).forEach(([id, v]) => { if (id !== video) v?.pause(); });
    void videos.current[video]?.play().catch(() => { /* queda la imagen */ });
    callar();
    if (!conSonido) return;
    const a = (audios.current[audio] ??= Object.assign(new Audio(`/sounds/verbena/${audio}.mp3`), { loop: audio !== 'cohete' }));
    if (audio === 'cohete') a.currentTime = 0;
    void a.play().catch(() => { /* sin sonido se ve igual */ });
  };

  const contratar = (acto: Acto) => {
    const hueco = cartel.indexOf(null);
    if (hueco < 0) return;
    setCartel(cartel.map((a, i) => (i === hueco ? acto : a)));
    setUltimo(acto);
    setCohete(false);
    poner(acto.video, acto.sonido);
  };
  const quitar = (n: number) => { setCartel(cartel.map((a, i) => (i === n ? null : a))); setCohete(false); };
  const lanzar = () => {
    setCohete(true);
    poner('cohete', 'cohete');
    // En móvil el botón queda debajo del vídeo: se sube para ver los fuegos.
    const v = videos.current.cohete;
    if (v && v.getBoundingClientRect().top < 0) v.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void logEvent('cta_click', articulo, 'blog_verbenas cohete');
  };
  const alternar = () => {
    if (sonido) callar(); else if (ultimo) poner(escena, cohete ? 'cohete' : ultimo.sonido, true);
    setSonido(!sonido);
  };

  const mensaje = cohete ? `¡Empiezan las fiestas! Cinco noches de música por ${euros(total)} €.`
    : queda < 0 ? 'No llega el dinero. Toca una noche para quitarla y prueba otra cosa.'
    : libres === 0 ? 'Cartel completo y dentro del presupuesto. Ya puedes lanzar el cohete.'
    : ultimo ? ultimo.nota
    : 'Toca una actuación y se apunta en la primera noche libre.';

  return (
    <section ref={zona} id="cartel" className="grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] scroll-mt-4" style={{ background: '#B3132B', color: '#fff' }}>
      <div className="flex flex-col lg:row-span-2" style={{ background: '#161412' }}>
        <div className="relative w-full h-[13rem] sm:h-[24rem] lg:h-auto lg:min-h-[26rem] lg:flex-1 overflow-hidden">
          {VIDEOS.map(v => (
            <video key={v} ref={el => { videos.current[v] = el; }} muted playsInline loop preload="none"
              poster={`/videos/verbena/${v}.jpg`} src={`/videos/verbena/${v}.mp4`} aria-hidden={v !== escena}
              aria-label={v === 'cohete' ? 'Fuegos artificiales en el cielo de noche' : ACTOS.find(a => a.video === v)?.ver}
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500" style={{ opacity: v === escena ? 1 : 0 }} />
          ))}
          <button type="button" aria-label={sonido ? 'Quitar sonido' : 'Poner sonido'} onClick={alternar}
            className="absolute right-3 bottom-3 w-11 h-11 rounded-full flex items-center justify-center shadow-lg active:scale-95" style={{ background: '#FFD84D', color: '#161412' }}>
            {sonido ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
        <div className="grid grid-cols-2" style={{ background: '#fff' }}>
          {ACTOS.map((a, i) => (
            <button key={a.id} type="button" disabled={libres === 0} onClick={() => contratar(a)}
              className="px-4 py-3 sm:px-6 sm:py-4 text-left active:brightness-90 disabled:cursor-default"
              style={{ background: ['#FFD84D', '#FF9F43', '#7FD1C7', '#F7B5CD'][i], color: '#161412', opacity: libres === 0 ? 0.6 : 1 }}>
              <span className="block text-sm sm:text-lg font-black leading-tight">{a.nombre}</span>
              <span className="block text-base sm:text-xl font-bold tabular-nums">{a.corto}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="order-first lg:order-none px-5 sm:px-10 lg:px-14 pt-8 lg:pt-10 pb-5">
        <h2 className="text-3xl sm:text-4xl font-black leading-tight mb-2">Monta tú el cartel de las fiestas</h2>
        <p className="text-base sm:text-lg leading-snug">Cinco noches y <strong>{euros(VERBENA.presupuesto)} €</strong>, lo que Turégano (Segovia) reservó en 2024 para siete actuaciones de sus fiestas. Cada una, a lo que pagó.</p>
      </div>
      <div className="px-5 sm:px-10 lg:px-14 pt-3 lg:pt-0 pb-8 lg:pb-10">
        <ol className="lg:border-t-2 lg:border-white/50">
          {NOCHES.map((n, i) => {
            const a = cartel[i];
            return (
              <li key={n} style={{ borderBottom: '1px solid rgba(255,255,255,.35)' }}>
                <button type="button" disabled={!a} onClick={() => quitar(i)} aria-label={a ? `Quitar ${a.nombre} del ${n.toLowerCase()}` : `${n}, noche libre`}
                  className="w-full flex items-center gap-3 py-2.5 text-left min-h-[2.75rem]">
                  <span className="w-[5.5rem] shrink-0 text-base font-black uppercase tracking-wide" style={{ color: '#FFD84D' }}>{n}</span>
                  <span className="flex-1 text-base sm:text-lg font-bold leading-tight">{a?.nombre ?? '. . .'}</span>
                  {a && <><span className="tabular-nums text-base">{a.corto}</span><X size={16} className="shrink-0" /></>}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="flex items-baseline justify-between gap-3 mt-5">
          <p className="text-3xl sm:text-4xl font-black tabular-nums">{euros(total)} €</p>
          <p className="text-base font-bold text-right">{queda < 0 ? `Te pasas ${euros(-queda)} €` : `Quedan ${euros(queda)} €`}</p>
        </div>
        <div className="h-3 mt-2" style={{ background: 'rgba(0,0,0,.3)' }}>
          <div className="h-full transition-all duration-500" style={{ width: `${Math.min(100, (total / VERBENA.presupuesto) * 100)}%`, background: queda < 0 ? '#161412' : '#FFD84D' }} />
        </div>
        <p className="text-lg font-bold leading-snug mt-4 min-h-[3.5rem]" aria-live="polite">{mensaje}</p>
        <button type="button" disabled={libres > 0 || queda < 0} onClick={lanzar}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black active:scale-95"
          style={libres > 0 || queda < 0 ? { background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,.5)' } : { background: '#FFD84D', color: '#161412', border: '2px solid #FFD84D' }}>
          <Rocket size={18} /> Lanzar el cohete
        </button>
        <p className="text-[11px] mt-6 leading-relaxed">
          Precios sin IVA, del <a className="underline" target="_blank" rel="noopener noreferrer" href={TUREGANO.url}>contrato público</a>. Vídeos: <a className="underline" target="_blank" rel="noopener noreferrer" href="https://mixkit.co/free-stock-video/concert/">Mixkit</a>. Sonidos CC0 de <a className="underline" target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/257422/">Freesound</a>: la orquesta es una banda grabada en la calle en Sevilla (alorange); el resto, de Vannipat, szegvari, Duesenbert y kyles.
        </p>
      </div>
    </section>
  );
}
