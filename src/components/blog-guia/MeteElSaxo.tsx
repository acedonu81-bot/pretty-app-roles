import { useEffect, useRef, useState } from 'react';
import { useMezcla } from './useMezcla';

/** Lo que dura el tema antes de volver a empezar. */
const DURA = 78;
const consejo = (dentro: boolean, seguido: number, veces: number) => {
  if (dentro) return seguido < 8 ? 'Ahí está. La gente levanta la cabeza.' : seguido < 25 ? 'Bien. Que baje a la pista y toque entre la gente.' : seguido < 40 ? 'Ve pensando en parar. Ya nadie se gira.' : 'Demasiado. Ha pasado de sorpresa a hilo musical.';
  if (!veces) return 'Solo la base. Espera un poco y suéltalo cuando te lo pida el cuerpo.';
  return seguido < 6 ? 'Fuera. Ahora se le echa de menos.' : 'Buen descanso. Cuando vuelva, volverán a mirar.';
};

/** El mismo tema grabado con saxo y sin saxo. Tú decides cuándo entra y ves cuánto rato lo has dejado. */
export default function MeteElSaxo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, segundos, suena } = useMezcla(articulo, 'mete_el_saxo');
  const [dentro, setDentro] = useState(false);
  const [veces, setVeces] = useState(0);
  const [tira, setTira] = useState<boolean[]>([]);
  const [fin, setFin] = useState(false);
  const vivo = useRef(false);

  useEffect(() => {
    if (!suena) return;
    const id = setInterval(() => {
      const s = Math.floor(segundos());
      if (s >= DURA) { setFin(true); callar(); return; }
      setTira(x => (x.length > s ? x : [...x, ...Array<boolean>(s + 1 - x.length).fill(vivo.current)]));
    }, 200);
    return () => clearInterval(id);
  }, [suena, segundos, callar]);
  const pon = (d: boolean) => {
    vivo.current = d; setDentro(d); if (d) setVeces(v => v + 1);
    volumen('con', d ? 1 : 0); volumen('sin', d ? 0 : 1);
  };
  const empezar = () => {
    vivo.current = false; setDentro(false); setVeces(0); setTira([]); setFin(false);
    void poner([{ id: 'sin', src: '/sounds/guias/saxo-sin.mp3', volumen: 1 }, { id: 'con', src: '/sounds/guias/saxo-con.mp3', volumen: 0 }]);
  };
  let seguido = 0;
  for (let i = tira.length - 1; i >= 0 && tira[i] === dentro; i--) seguido++;
  const rato = tira.filter(Boolean).length;
  const final = rato === 0 ? 'Has pagado a un saxofonista para que mire.' : rato > DURA * 0.7 ? `Ha tocado ${rato} de ${DURA} segundos. Déjale respirar y lucirá el doble.` : `${veces === 1 ? 'Una entrada' : `${veces} entradas`} y ${rato} segundos tocando. Así se hace: poco y en su sitio.`;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#134E4A', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative h-52 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#0B302D' }}>
          <img src="/images/blog/guias/saxo-escena.jpg" alt="Dos saxofonistas tocan juntas en un escenario" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-all duration-500" style={{ filter: dentro && suena ? 'none' : 'brightness(.35) saturate(.4)', transform: dentro && suena ? 'scale(1.06)' : 'none' }} />
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Tú mandas al saxo</h2>
          <p className="text-lg sm:text-xl leading-snug mt-2">Un tema de un minuto largo. Decide cuándo entra y cuándo se calla.</p>
          <div className="flex h-12 mt-5 gap-px" role="img" aria-label={`El saxo ha tocado ${rato} de ${tira.length} segundos`}>{Array.from({ length: DURA }, (_, i) => (
            <span key={i} className="flex-1 self-end" style={{ height: tira[i] ? '100%' : '35%', background: i >= tira.length ? 'rgba(255,255,255,.16)' : tira[i] ? '#FFD84D' : 'rgba(255,255,255,.6)' }} />))}</div>
          <p className="text-sm font-bold mt-1">Amarillo, con saxo. Blanco, sin él.</p>
          <p className="text-lg sm:text-2xl font-black leading-snug mt-4 min-h-[5rem] sm:min-h-[6rem]" style={{ color: '#FFD84D' }} aria-live="polite">{fin ? final : suena ? consejo(dentro, seguido, veces) : ''}</p>
          <div className="flex flex-wrap gap-3">
            {suena
              ? <><button type="button" aria-pressed={dentro} onClick={() => pon(!dentro)} className="px-8 py-5 text-xl sm:text-2xl font-black" style={{ background: dentro ? '#fff' : '#FFD84D', color: '#161412' }}>{dentro ? 'Que se calle' : 'Que entre el saxo'}</button>
                <button type="button" onClick={callar} className="px-6 py-3 text-lg font-black" style={{ border: '3px solid #fff' }}>Parar</button></>
              : <button type="button" onClick={empezar} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{tira.length ? 'Otra vez' : 'Poner la música'}</button>}
          </div>
          <p className="text-xs leading-relaxed mt-6">Suena «Jazz Funk no1» de Claude Reid, <a className="underline" href="https://commons.wikimedia.org/wiki/File:Jazz_Funk_no1_(accompagnement).flac" target="_blank" rel="noopener noreferrer">sin saxo</a> y <a className="underline" href="https://commons.wikimedia.org/wiki/File:Jazz_Funk_no1_(saxophone).flac" target="_blank" rel="noopener noreferrer">con saxo</a>, recortado e igualado de volumen (<a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Carmichael_Garcia_INNt%C3%B6ne_02.jpg" target="_blank" rel="noopener noreferrer">Schorle</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
        </div>
      </div>
    </section>
  );
}
