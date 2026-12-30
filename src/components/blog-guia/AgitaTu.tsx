import { useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

/** Medir, llenar de hielo, colar y poner la piel de naranja. Supuesto nuestro: se dice en la pieza. */
const RESTO = 45;
const TOPE = 25;
const juicio = (s: number) => {
  if (s < 9) return 'Corto. Con tan poco rato, el cóctel sale templado.';
  if (s <= 16) return 'En su punto. La coctelera ya quema de fría en las manos.';
  return 'Te has pasado. El hielo se deshace y sabe a agua.';
};

/** Vídeo real de una coctelera que solo se mueve mientras agitas; con tu tiempo sale la cola de la barra. */
export default function AgitaTu({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'agita_tu');
  const video = useRef<HTMLVideoElement>(null);
  const reloj = useRef<number>();
  const [estado, setEstado] = useState<'quieta' | 'agitando' | 'servido'>('quieta');
  const [seg, setSeg] = useState(0);
  const [invitados, setInvitados] = useState(40);
  const segRef = useRef(0);

  const parar = () => { window.clearInterval(reloj.current); video.current?.pause(); };
  const servir = () => { parar(); sonar('/sounds/guias/servir.mp3', { volumen: 0.9 }); setEstado('servido'); };
  const agitar = () => {
    segRef.current = 0; setSeg(0); setEstado('agitando');
    sonar('/sounds/guias/coctelera.mp3', { bucle: true });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) void video.current?.play().catch(() => { /* se queda la foto */ });
    window.clearInterval(reloj.current);
    reloj.current = window.setInterval(() => {
      segRef.current += 1; setSeg(segRef.current);
      if (segRef.current >= TOPE) servir();
    }, 1000);
  };
  useEffect(() => {
    const el = zona.current;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || !reloj.current) return;
      window.clearInterval(reloj.current); video.current?.pause(); callar();
      setEstado(x => (x === 'agitando' ? 'quieta' : x));
    });
    if (el) obs.observe(el);
    return () => { obs.disconnect(); window.clearInterval(reloj.current); };
  }, [callar, zona]);

  const cada = seg + RESTO;
  const minutos = Math.ceil((invitados * cada) / 60);
  const manos = Math.max(1, Math.ceil(minutos / 20));
  return (
    <section ref={zona} aria-labelledby="pieza" className="relative overflow-hidden" style={{ background: '#115E59', color: '#fff' }}>
      <video ref={video} src="/videos/guias/coctelera.mp4" poster="/images/blog/guias/v-coctelera.jpg" muted loop playsInline preload="metadata" aria-hidden="true" className="block w-full h-48 sm:h-72 lg:h-full lg:absolute lg:inset-0 object-cover object-[60%_0%]" />
      <div className="hidden lg:block absolute inset-0" aria-hidden style={{ background: 'linear-gradient(90deg, rgba(17,94,89,.97) 0%, rgba(17,94,89,.9) 45%, rgba(17,94,89,0) 78%)' }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-16 lg:min-h-[40rem] flex flex-col justify-between gap-5">
        <div className="max-w-2xl">
          <h2 id="pieza" className="text-4xl sm:text-6xl font-black leading-tight">Agítalo tú</h2>
          {estado !== 'servido' && <p className="text-lg sm:text-2xl mt-3">{estado === 'quieta' ? 'Dale, cuenta en la cabeza y para cuando creas que está. Lo normal son entre 10 y 15 segundos.' : 'No mires el reloj. Para cuando esté.'}</p>}
          {estado === 'servido' && (
            <div aria-live="polite">
              <p className="text-5xl sm:text-8xl font-black mt-1 tabular-nums" style={{ color: '#FFD84D' }}>{seg} s</p>
              <p className="text-lg sm:text-2xl font-bold">{juicio(seg)}</p>
            </div>)}
        </div>
        {estado === 'servido' && (
          <div className="max-w-2xl">
            <label className="block text-lg sm:text-xl font-black"><span className="flex items-baseline justify-between gap-3">Ahora haz uno para cada invitado <span className="text-4xl tabular-nums">{invitados}</span></span>
              <input type="range" min={10} max={120} step={5} value={invitados} onChange={e => setInvitados(+e.target.value)} className="w-full mt-3 h-2 cursor-pointer" style={{ accentColor: '#FFD84D' }} />
            </label>
            <p className="text-xl sm:text-3xl font-black leading-snug mt-4" aria-live="polite">A tu ritmo, el último bebe dentro de <span style={{ color: '#FFD84D' }}>{minutos} minutos</span>. {manos > 1 ? `Con ${manos} personas en la barra, en ${Math.ceil(minutos / manos)}.` : 'Con una persona basta.'}</p>
          </div>)}
        <div>
          <button type="button" onClick={estado === 'agitando' ? servir : agitar} className="px-8 py-4 text-xl font-black" style={{ background: estado === 'agitando' ? '#fff' : '#FFD84D', color: '#161412' }}>{estado === 'quieta' ? 'Agitar' : estado === 'agitando' ? 'Ya está, sírvelo' : 'Agitar otro'}</button>
          <p className="text-xs leading-relaxed mt-5 max-w-2xl">A tus segundos les sumamos {RESTO} por medir, colar y decorar. Es un cálculo nuestro, uno detrás de otro. Vídeo: <a className="underline" href="https://mixkit.co/free-stock-video/barista-waving-a-cocktail-shaker-4174/" target="_blank" rel="noopener noreferrer">Mixkit</a>. Coctelera y copa reales, de <a className="underline" href="https://freesound.org/s/148168/" target="_blank" rel="noopener noreferrer">bhweber</a> y <a className="underline" href="https://freesound.org/s/71415/" target="_blank" rel="noopener noreferrer">philberts</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
