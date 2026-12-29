import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Teleprompter del artículo de speakers (29 dic 2026): se lee en voz alta la
 * apertura de una gala, dice el ritmo y suena un aplauso grabado. No graba nada
 * ni pide el micrófono: solo cuenta el tiempo.
 * - Micro: Glide, Wikimedia Commons, CC BY 3.0.
 * - Aplauso: RHumphries, Wikimedia Commons, CC BY 3.0.
 * - Ritmo de 125 a 175 palabras por minuto: Universidad de Cantabria.
 */
export const FUENTE_RITMO = 'https://ocw.unican.es/pluginfile.php/363/course/section/163/2-7.pdf';
const TEXTO = 'Buenas noches a todos y bienvenidos. Esta sala lleva semanas esperando este momento, y yo llevo toda la tarde ensayando para no equivocarme con los apellidos. Hoy vamos a dar tres premios, vamos a cenar muy bien y vamos a terminar bailando, aunque ahora mismo alguno lo niegue. Pero antes, un favor: mirad a la persona que tenéis al lado. Sin ella, este año no habría salido igual. Así que el primer aplauso de la noche no es para el escenario. Es para vosotros.';
const PALABRAS = TEXTO.split(' ');
const GUIA = 150; // palabras por minuto a las que avanza el texto
const [LENTO, RAPIDO] = [125, 175];
const [DESDE, HASTA] = [80, 220]; // extremos de la escala

const veredicto = (ppm: number) => ppm > 260 ? 'Tan rápido no lo ha entendido nadie. ¿Lo has leído en voz alta?'
  : ppm > RAPIDO ? 'Vas deprisa. Haz una pausa antes de cada frase importante.'
  : ppm >= LENTO ? 'Ese es el ritmo. Se te entiende y no se duermen.'
  : 'Vas despacio. Para una gala, un poco más de energía.';

export default function Teleprompter({ articulo }: { articulo: string }) {
  const [fase, setFase] = useState<'antes' | 'leyendo' | 'fin'>('antes');
  const [van, setVan] = useState(0);
  const [ppm, setPpm] = useState(0);
  const inicio = useRef(0);
  const reloj = useRef(0);
  const aplauso = useRef<HTMLAudioElement | null>(null);
  const caja = useRef<HTMLDivElement>(null);

  const parar = useCallback(() => window.clearInterval(reloj.current), []);
  useEffect(() => () => { parar(); aplauso.current?.pause(); }, [parar]);

  // El texto sube solo, como en un teleprompter: se mueve la caja, no la página.
  useEffect(() => {
    const c = caja.current;
    const palabra = c?.querySelector<HTMLElement>(`[data-n="${van}"]`);
    if (c && palabra && fase === 'leyendo') c.scrollTop = palabra.offsetTop - c.clientHeight / 3;
  }, [van, fase]);

  const empezar = () => {
    parar();
    aplauso.current ??= new Audio('/sounds/speaker/aplauso.mp3');
    aplauso.current.pause();
    aplauso.current.load();
    inicio.current = performance.now();
    setVan(0);
    setFase('leyendo');
    void logEvent('cta_click', articulo, 'blog_speaker teleprompter');
    reloj.current = window.setInterval(() => {
      setVan(Math.min(PALABRAS.length - 1, Math.floor((performance.now() - inicio.current) / 60000 * GUIA)));
    }, 100);
  };

  const terminar = () => {
    parar();
    const minutos = (performance.now() - inicio.current) / 60000;
    const r = Math.round(PALABRAS.length / minutos);
    setPpm(r);
    setFase('fin');
    void logEvent('cta_click', articulo, `blog_speaker ritmo ${Math.min(r, 999)}`);
    if (r <= 260) void aplauso.current?.play().catch(() => { /* sin sonido, el resultado se ve igual */ });
  };

  const pos = (n: number) => `${Math.min(100, Math.max(0, (n - DESDE) / (HASTA - DESDE) * 100))}%`;

  return (
    <section id="teleprompter" className="grid lg:grid-cols-[2fr_3fr] scroll-mt-4" style={{ background: '#115E59', color: '#fff' }}>
      <img src="/images/blog/speaker/micro.jpg" alt="Micrófono clásico dorado" loading="lazy" className="block w-full h-52 sm:h-72 lg:h-full lg:min-h-[36rem] object-cover" style={{ objectPosition: '65% 30%' }} />
      <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-10">
        <h2 className="text-3xl sm:text-4xl font-black mb-2">Abre tú la gala</h2>
        <p className="text-lg mb-6">Léelo en voz alta, como si hubiera doscientas personas delante. Al acabar te decimos a qué ritmo hablas.</p>
        <div ref={caja} className="relative overflow-y-auto h-56 sm:h-64 mb-6 pr-2 text-2xl sm:text-3xl font-bold leading-relaxed" tabIndex={0} aria-label="Texto para leer">
          {PALABRAS.map((p, i) => (
            <span key={i} data-n={i} style={{ color: fase !== 'leyendo' || i > van ? '#fff' : '#FFD84D', opacity: fase === 'leyendo' && i > van + 14 ? 0.55 : 1 }}>{p} </span>
          ))}
        </div>
        {fase === 'fin' && (
          <div className="mb-6" aria-live="polite">
            <p className="text-5xl sm:text-6xl font-black" style={{ color: '#FFD84D' }}>{ppm > 999 ? '+999' : ppm} <span className="text-xl sm:text-2xl">palabras por minuto</span></p>
            <p className="text-lg font-bold mt-1 mb-5">{veredicto(ppm)}</p>
            <div className="relative h-4 mb-2" style={{ background: 'rgba(255,255,255,.25)' }}>
              <span className="absolute inset-y-0" style={{ left: pos(LENTO), right: `calc(100% - ${pos(RAPIDO)})`, background: '#FFD84D' }} />
              <span className="absolute -top-2 h-8 w-1.5 -ml-[3px]" style={{ left: pos(ppm), background: '#fff' }} />
            </div>
            <p className="text-sm">En amarillo, lo habitual al hablar en público: de {LENTO} a {RAPIDO}, según la <a href={FUENTE_RITMO} target="_blank" rel="noopener" className="underline">Universidad de Cantabria</a>.</p>
          </div>
        )}
        {fase === 'leyendo'
          ? <button type="button" onClick={terminar} className="self-start inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#fff', color: '#115E59' }}><Square size={16} fill="currentColor" /> He terminado</button>
          : <button type="button" onClick={empezar} className="self-start inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#FFD84D', color: '#161412' }}><Mic size={18} /> {fase === 'fin' ? 'Otra vez' : 'Empezar a leer'}</button>}
        <p className="text-[11px] mt-6" style={{ color: '#CCFBF1' }}>
          No grabamos tu voz, solo medimos el tiempo. Foto: <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Microbokeh2.jpg">Glide</a> (CC BY 3.0). Aplauso: <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Applause-2.ogg">RHumphries</a> (CC BY 3.0), editado.
        </p>
      </div>
    </section>
  );
}
