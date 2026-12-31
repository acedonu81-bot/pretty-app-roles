import { useState } from 'react';
import { useMezcla } from './useMezcla';

/** Los cuatro ratos de una fiesta de empresa y entre qué dos puntos tiene que estar la música en cada uno. */
const RATOS = [
  { hora: '20:30', nombre: 'Cóctel', min: 22, max: 42, bajo: 'Se oyen los hielos y a los de contabilidad. Súbela un poco.', bien: 'Ahí. Se nota que hay música y nadie tiene que acercarse para hablar.', alto: 'Ya están gritándose al oído con la primera copa. Demasiado pronto.' },
  { hora: '21:30', nombre: 'Cena', min: 8, max: 26, bajo: 'Un comedor sin música parece una reunión. Pon algo.', bien: 'Perfecto. Es la mejor hora para que se conozcan los que no se conocen.', alto: 'La mesa del fondo ha dejado de hablar. Están mirando el móvil.' },
  { hora: '22:45', nombre: 'Discurso', min: 0, max: 4, bajo: '', bien: 'Silencio total. Habla el jefe y se oye. Es el minuto en que más se nota un DJ.', alto: 'El jefe está hablando y suena música. Bájala del todo.' },
  { hora: '23:45', nombre: 'Baile', min: 72, max: 100, bajo: 'Con esto no se levanta nadie. Y si no lo hacen ahora, piden el abrigo.', bien: 'Ahora sí. Ya nadie quiere hablar, que es de lo que se trataba.', alto: '' },
] as const;
const CHARLA = ['«Oye,', '¿tú', 'sabes', 'si', 'el', 'año', 'que', 'viene', 'nos', 'mudan', 'de', 'oficina?»', '«Yo', 'solo', 'sé', 'que', 'la', 'de', 'personal', 'está', 'mirando', 'pisos', 'en', 'Getafe.»'];

/** Subes y bajas la música en cada rato de la fiesta y ves cuánta conversación se entiende. */
export default function TeOyesHablar({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'te_oyes_hablar');
  const [i, setI] = useState(0);
  const [musica, setMusica] = useState(60);
  const [hechos, setHechos] = useState<number[]>([]);
  const r = RATOS[i];
  const estado = musica < r.min ? 'bajo' : musica > r.max ? 'alto' : 'bien';
  const vMusica = (m: number) => (m / 100) ** 1.7;
  const vGente = (n: number) => (n === 2 ? 0.05 : n === 3 ? 0.35 : 0.8);
  const arranca = (n: number, m: number) => void poner([{ id: 'musica', src: '/sounds/guias/empresa-musica.mp3', volumen: vMusica(m) }, { id: 'gente', src: '/sounds/guias/comedor-lleno.mp3', volumen: vGente(n) }]);
  const mover = (m: number) => { setMusica(m); if (suena) volumen('musica', vMusica(m)); else arranca(i, m); };
  const siguiente = () => {
    const n = (i + 1) % RATOS.length;
    setHechos(h => (n === 0 ? [] : [...h, i])); setI(n);
    if (suena) volumen('gente', vGente(n));
  };
  // Cada palabra deja de entenderse a un volumen distinto; a tope no queda ninguna.
  const seEntiende = (n: number) => musica < 36 + ((n * 37 + 23) % 45);
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#1E1B4B', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative flex items-center min-h-[13rem] sm:min-h-[24rem] overflow-hidden">
          <img src="/images/blog/guias/empresa-cena.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'rgba(20,16,60,.62)' }} />
          <p className="relative px-5 sm:px-10 py-6 text-xl sm:text-4xl font-black leading-snug" aria-label="Conversación en la mesa">{CHARLA.map((p, n) => (
            <span key={n} className="motion-safe:transition-all duration-300" style={{ opacity: seEntiende(n) ? 1 : 0.16, filter: seEntiende(n) ? 'none' : 'blur(5px)' }}>{p} </span>))}</p>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿Te oyes hablar?</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Eres el DJ de la cena de empresa. Pon la música a su sitio en cada momento.</p>
          <ol className="flex gap-1.5 mt-5">{RATOS.map((x, n) => (
            <li key={x.hora} className="flex-1 pt-2 text-sm sm:text-base font-bold leading-tight" aria-current={n === i} style={{ borderTop: `6px solid ${n === i ? '#FFD84D' : hechos.includes(n) ? '#A5B4FC' : 'rgba(255,255,255,.25)'}` }}>{x.hora}<span className="block text-xs sm:text-sm font-normal">{x.nombre}</span></li>))}</ol>
          <label className="block mt-5 text-base font-bold">Música
            <input type="range" min={0} max={100} value={musica} onChange={e => mover(Number(e.target.value))} aria-valuetext={`${musica} de 100`} className="block w-full h-12 accent-[#FFD84D]" /></label>
          <p className="text-lg sm:text-2xl font-black leading-snug mt-2 min-h-[5rem] sm:min-h-[6rem]" style={{ color: estado === 'bien' ? '#FFD84D' : '#fff' }} aria-live="polite">{r[estado]}</p>
          <div className="flex gap-3">
            <button type="button" onClick={siguiente} disabled={estado !== 'bien'} className="px-7 py-3.5 text-lg font-black disabled:opacity-40" style={{ background: '#fff', color: '#161412' }}>{i === RATOS.length - 1 ? 'Otra fiesta' : `Pasar a las ${RATOS[i + 1].hora}`}</button>
            {suena && <button type="button" onClick={callar} className="px-5 py-3.5 text-lg font-black" style={{ border: '3px solid #fff' }}>Silencio</button>}
          </div>
          <p className="text-xs leading-relaxed mt-6">Música de <a className="underline" href="https://freesound.org/s/572781/" target="_blank" rel="noopener noreferrer">josefpres</a> y comedor lleno de verdad, La Pepica, en Valencia, grabado por <a className="underline" href="https://freesound.org/people/fadyhaddad/sounds/540807/" target="_blank" rel="noopener noreferrer">fadyhaddad</a> (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/formal-new-years-party" target="_blank" rel="noopener noreferrer">Burst</a>. La conversación es inventada.</p>
        </div>
      </div>
    </section>
  );
}
