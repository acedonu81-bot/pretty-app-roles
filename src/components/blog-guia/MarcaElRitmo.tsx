import { useRef, useState } from 'react';
import { useMezcla } from './useMezcla';

const TEMAS = [
  { bpm: 124, nombre: 'Tech house', cuando: 'Lo aguanta todo el mundo, también quien no escucha techno. Para una terraza, una marca o el principio de la noche.' },
  { bpm: 128, nombre: 'Techno', cuando: 'El de sala. Con esto se llega a las cuatro de la mañana sin que nadie se vaya a casa agotado.' },
  { bpm: 143, nombre: 'Hard techno', cuando: 'Aquí se viene a sudar. Si en la fiesta hay cuñados, avísales.' },
  { bpm: 150, nombre: 'Schranz', cuando: 'Bombo, metal y poco más. Para quien lo pide por su nombre. Nadie lo pide por error.' },
];
type Tema = (typeof TEMAS)[number];
const TOQUES = 8;
const cercano = (bpm: number) => TEMAS.reduce((a, b) => (Math.abs(b.bpm - bpm) < Math.abs(a.bpm - bpm) ? b : a));

/** Marcas el ritmo con el dedo, contamos tus golpes por minuto y entra el tema que va a esa velocidad. */
export default function MarcaElRitmo({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'marca_ritmo');
  const golpes = useRef<number[]>([]);
  const [van, setVan] = useState(0);
  const [mio, setMio] = useState<number | null>(null);
  const [tema, setTema] = useState<Tema | null>(null);

  const poneTema = (t: Tema, aMiRitmo?: number) => {
    const ritmo = aMiRitmo ? Math.max(0.95, Math.min(1.05, aMiRitmo / t.bpm)) : 1;
    setTema(t);
    void poner([{ id: 'tema', src: `/sounds/guias/techno-${t.bpm}.mp3`, volumen: 1, ritmo }]);
  };
  const toca = () => {
    const ya = performance.now(), g = golpes.current;
    if (suena) callar();
    if (!g.length || ya - g[g.length - 1] > 2000) { golpes.current = [ya]; setVan(1); setMio(null); setTema(null); return; }
    g.push(ya); setVan(g.length);
    if (g.length < 3) return;
    const bpm = Math.round((60000 * (g.length - 1)) / (ya - g[0]));
    setMio(bpm);
    if (g.length === TOQUES) { golpes.current = []; poneTema(cercano(bpm), bpm); }
  };
  const elegir = (t: Tema) => { golpes.current = []; setVan(0); setMio(null); if (suena && tema === t) callar(); else poneTema(t); };
  const frase = !tema ? '' : mio && mio < 112 ? `Eso no es techno, es reguetón. Te ponemos lo más tranquilo que tenemos.`
    : mio && mio > 165 ? 'Respira. Ni en un polígono van tan rápido.' : tema.cuando;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#C6F135', color: '#161412' }}>
      <style>{'@media (prefers-reduced-motion: no-preference){.late-techno{animation:late-techno 1s infinite cubic-bezier(.2,.7,.3,1)}}@keyframes late-techno{0%{transform:scale(1.09)}60%,100%{transform:scale(1)}}'}</style>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-44 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#3F4D10' }}>
          <img src="/images/blog/guias/techno-cabina.jpg" alt="Un DJ de barba blanca toca un sintetizador lleno de cables" className={`absolute inset-0 w-full h-full object-cover ${suena ? 'late-techno' : ''}`} style={{ objectPosition: '55% 30%', animationDuration: tema ? `${60 / (mio && Math.abs(mio / tema.bpm - 1) < 0.05 ? mio : tema.bpm)}s` : undefined }} />
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿A qué velocidad vas tú?</h2>
          <p className="text-lg sm:text-xl leading-snug mt-2">Dale ocho golpes al botón, al ritmo que te pida el cuerpo.</p>
          <div className="flex items-center gap-5 mt-4">
            <button type="button" onPointerDown={toca} onKeyDown={e => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); toca(); } }} className="shrink-0 h-28 w-28 sm:h-36 sm:w-36 rounded-full text-xl font-black select-none touch-manipulation active:scale-95" style={{ background: '#161412', color: '#C6F135' }}>{van > 0 && van < TOQUES ? `${van} de ${TOQUES}` : suena ? 'Otra vez' : 'Golpea'}</button>
            <p className="leading-none"><span className="block text-6xl sm:text-8xl font-black tabular-nums">{mio ?? tema?.bpm ?? 0}</span><span className="block text-base font-bold mt-1">golpes por minuto</span></p>
          </div>
          <div className="min-h-[7.5rem] mt-4" aria-live="polite">{tema && <>
            <p className="text-2xl sm:text-3xl font-black">{tema.nombre}</p>
            <p className="text-lg leading-snug mt-1">{frase}</p></>}</div>
          <p className="text-base font-bold mb-2">O elige y escucha</p>
          <div className="grid grid-cols-2 gap-1" role="group" aria-label="Estilos">{TEMAS.map(t => (
            <button key={t.bpm} type="button" aria-pressed={suena && tema === t} onClick={() => elegir(t)} className="py-3 px-2 text-base font-black" style={{ background: suena && tema === t ? '#161412' : 'rgba(22,20,18,.12)', color: suena && tema === t ? '#C6F135' : '#161412' }}>{t.nombre}, {t.bpm}</button>))}</div>
          {suena && <div className="mt-3"><button type="button" onClick={callar} className="px-6 py-3 text-base font-black" style={{ background: '#fff' }}>Silencio</button></div>}
          <p className="text-xs leading-relaxed mt-5">Música de Teacoma, Doctor_Dreamchip, SamuSounds79 y Cyclez en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:5D1_2256.jpg" target="_blank" rel="noopener noreferrer">korowabar</a>, CC BY-SA 4.0.</p>
        </div>
      </div>
    </section>
  );
}
