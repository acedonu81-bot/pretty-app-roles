import { useState } from 'react';
import { Hand, Square, Volume2 } from 'lucide-react';
import { useMezcla } from './useMezcla';

/** Rumba a 120 BPM: un golpe cada medio segundo; el primero cae a 60 ms (medido en el archivo). */
const PASO = 0.5, FASE = 0.06, TOTAL = 16;

/** Dieciséis palmas sobre una rumba. Se mide si son regulares, no si el altavoz llega tarde. */
export default function DaPalmas({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, suena } = useMezcla(articulo, 'da_palmas');
  const [golpes, setGolpes] = useState<number[]>([]);
  const [final, setFinal] = useState(false);
  const [baile, setBaile] = useState(false);

  const palma = () => {
    if (!suena || baile) { setGolpes([]); setFinal(false); setBaile(false); void poner([{ id: 'rumba', src: '/sounds/guias/rumba.mp3', volumen: 0.9 }]); return; }
    const t = segundos();
    if (t <= 0.2) return;
    const resto = (((t - FASE) % PASO) + PASO) % PASO;
    const g = [...golpes, resto > PASO / 2 ? resto - PASO : resto];
    setGolpes(g);
    if (g.length === TOTAL) { callar(); setFinal(true); }
  };
  const oirles = () => { if (baile && suena) { callar(); setBaile(false); return; } setBaile(true); setFinal(false); setGolpes([]); void poner([{ id: 'flamenco', src: '/sounds/guias/flamenco-palmas.mp3', volumen: 0.95 }]); };

  // Los dos primeros son de entrar en el compás. El retraso fijo (altavoz, dedo) se descuenta.
  // Media en círculo: 240 ms antes y 240 ms después del golpe están casi en el mismo sitio.
  const utiles = golpes.slice(2), ang = utiles.map(x => (x / PASO) * 2 * Math.PI);
  const media = utiles.length ? (Math.atan2(ang.reduce((a, b) => a + Math.sin(b), 0), ang.reduce((a, b) => a + Math.cos(b), 0)) / (2 * Math.PI)) * PASO : 0;
  const centrar = (x: number) => { const d = x - media; return d > PASO / 2 ? d - PASO : d < -PASO / 2 ? d + PASO : d; };
  const ms = Math.round(Math.sqrt(utiles.reduce((a, b) => a + centrar(b) ** 2, 0) / (utiles.length || 1)) * 1000);
  const jugando = suena && !baile;
  const dice = ms <= 30 ? 'Vas como un metrónomo. Puedes salir a dar palmas detrás de cualquiera.' : ms <= 55 ? 'Muy bien. Se te va alguna, pero nadie en la pista lo notaría.' : ms <= 90 ? 'Entras y sales del compás. Cierra los ojos y mueve el pie antes que la mano.' : 'Hoy el compás iba por su lado. Prueba otra vez, contando en voz baja.';

  return (
    <section ref={zona} aria-labelledby="pieza" className="relative overflow-hidden" style={{ background: '#9F1239', color: '#fff' }}>
      <img src="/images/blog/guias/baile-1.jpg" alt="" loading="lazy" className="absolute inset-y-0 right-0 h-full w-full lg:w-3/5 object-cover" style={{ objectPosition: '60% 30%' }} />
      <div className="relative" style={{ background: 'linear-gradient(90deg, rgba(136,14,48,.97) 42%, rgba(136,14,48,.35))' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Dieciséis palmas a compás</h2>
          <p className="text-lg mt-3 max-w-xl">Suena una rumba. Toca el botón con cada golpe, como si estuvieras en el corro.</p>
          <button type="button" onPointerDown={e => { e.preventDefault(); palma(); }} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); palma(); } }}
            className="mt-7 flex flex-col items-center justify-center gap-3 w-full max-w-md h-48 text-2xl font-black select-none active:scale-[.98] transition-transform" style={{ background: '#FFD84D', color: '#161412', touchAction: 'manipulation' }}>
            <Hand size={56} strokeWidth={1.6} />{jugando ? `Palma ${golpes.length} de ${TOTAL}` : final ? 'Otra vez' : 'Que suene la rumba'}</button>
          <div className="relative w-full max-w-md h-14 mt-5 overflow-hidden" style={{ background: 'rgba(0,0,0,.25)' }} aria-hidden="true">
            <span className="absolute inset-y-0 left-1/2 w-1 -ml-0.5" style={{ background: '#fff' }} />
            {golpes.map((g, i) => <span key={i} className="absolute top-2 bottom-2 w-1.5 -ml-[3px]" style={{ left: `${50 + ((final ? centrar(g) : g) / (PASO / 2)) * 48}%`, background: '#FFD84D', opacity: i < 2 ? 0.35 : 0.9 }} />)}
          </div>
          <p className="text-sm mt-1.5 max-w-md flex justify-between"><span>antes</span><span>en el golpe</span><span>después</span></p>
          <div className="min-h-[7rem] mt-4 max-w-lg" aria-live="polite">
            {final && <><p className="text-3xl font-black" style={{ color: '#FFD84D' }}>Te desvías {ms} milésimas de segundo</p><p className="text-lg mt-1">{dice}</p></>}
            {baile && suena && <p className="text-lg font-bold">Un grupo de bailaores, sin guitarra ni nada: solo palmas y tacones.</p>}
          </div>
          <button type="button" onClick={oirles} className="inline-flex items-center gap-3 text-lg font-bold underline underline-offset-8">{baile && suena ? <><Square size={16} fill="currentColor" /> Parar</> : <><Volume2 size={20} /> Oír cómo lo hacen ellos</>}</button>
          <p className="text-xs mt-7 max-w-xl">Rumba de <a className="underline" href="https://freesound.org/people/bernardogc/sounds/814330/" target="_blank" rel="noopener noreferrer">bernardogc</a> y bailaores grabados por <a className="underline" href="https://freesound.org/people/phonoflora/sounds/500142/" target="_blank" rel="noopener noreferrer">phonoflora</a>, CC0. En la foto, Paula Comitre, del <a className="underline" href="https://www.flickr.com/photos/palacio_orive/41549731555/" target="_blank" rel="noopener noreferrer">Ayuntamiento de Córdoba</a> (<a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>).</p>
        </div>
      </div>
    </section>
  );
}
