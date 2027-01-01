import { useState } from 'react';
import { CalendarDays, Sun } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Cinco tonos pintados en el cuello. El 2 es el de junio y el 4 el de después de la playa. */
const TONOS = ['rgb(238,202,175)', 'rgb(208,162,129)', 'rgb(190,145,111)', 'rgb(173,128,95)', 'rgb(132,88,57)'];
const BUENO = { junio: 1, agosto: 3 } as const;
const MORENO = 'brightness(.76) saturate(1.28)';

/** Probar la base en el cuello: la que desaparece en junio canta en agosto. */
export default function TuBaseEnAgosto({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'tu_base_agosto');
  const [mes, setMes] = useState<'junio' | 'agosto'>('junio');
  const [cual, setCual] = useState<number | null>(null);
  const bueno = BUENO[mes], acierta = cual === bueno;
  const titular = cual === null ? 'Cinco tonos en el cuello' : acierta ? 'Esa es: no se ve' : cual < bueno ? 'Muy clara' : 'Muy oscura';
  const detalle = cual === null ? (mes === 'junio' ? 'Busca el que se pierde en la piel.' : 'La misma piel después de dos semanas de playa. Búscalo otra vez.')
    : acierta ? (mes === 'junio' ? 'Ahora pulsa «Después de la playa» y mira lo que le pasa.' : 'Dos tonos más que en junio. Por eso la base se elige el día de antes y no en la prueba de primavera.')
      : cual < bueno ? (mes === 'agosto' && cual === BUENO.junio ? 'Es la que iba perfecta en junio. En la foto, la cara saldría más clara que los hombros.' : 'La cara quedaría como con una careta. Se nota en el borde de la mandíbula.')
        : 'Más morena de cara que de escote. Con flash se ve todavía más.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#7C3A1D', color: '#fff' }}>
      <div className="grid grid-cols-[46%_54%] lg:grid-cols-2 max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden self-start max-lg:sticky max-lg:top-0 aspect-[1/2.2] lg:aspect-[672/1143] lg:h-[44rem] lg:justify-self-end">
          <img src="/images/blog/guias/marbella-piel.jpg" alt="Piel del cuello de una mujer, de cerca, con luz suave" className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-700" style={{ filter: mes === 'agosto' ? MORENO : undefined }} />
          {TONOS.map((c, i) => (
            <button key={c} type="button" onClick={() => { sonar('/sounds/guias/brocha.mp3', { volumen: .6 }); setCual(i); }} aria-label={`Tono ${i + 1}`} aria-pressed={cual === i} className="absolute" style={{ left: '26%', width: '50%', top: `${8 + i * 17.5}%`, height: '11%' }}>
              <span className="absolute inset-0" style={{ background: c, borderRadius: '48% 52% 55% 45% / 60% 50% 50% 40%', filter: 'blur(3px)', opacity: .9 }} />
              {cual === i && <span className="absolute -inset-2 rounded-[40%]" style={{ border: '3px solid #FFD84D' }} />}
            </button>))}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-xl sm:text-5xl font-black leading-tight">Encuentra tu base</h2>
          <p className="text-base sm:text-xl leading-snug mt-3">La buena es la que desaparece. Toca la pincelada que no se ve.</p>
          <div className="grid sm:grid-cols-2 gap-2 mt-5">
            {([['junio', 'La prueba, en junio', CalendarDays], ['agosto', 'Después de la playa', Sun]] as const).map(([id, t, I]) => (
              <button key={id} type="button" aria-pressed={mes === id} onClick={() => { medir(); setMes(id); setCual(null); }} className="flex items-center gap-2 px-3 py-3 text-base sm:text-lg font-black leading-tight text-left" style={mes === id ? { background: '#FFD84D', color: '#161412' } : { border: '2px solid #fff' }}><I aria-hidden className="shrink-0" /> {t}</button>))}
          </div>
          <div aria-live="polite" className="min-h-[13rem] sm:min-h-[9rem] mt-5">
            <p className="text-xl sm:text-3xl font-black leading-tight" style={{ color: '#FFD84D' }}>{titular}</p>
            <p className="text-base sm:text-lg leading-snug font-bold mt-1">{detalle}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">El moreno está hecho en el ordenador para que compares. Foto: {enlace('https://www.pexels.com/photo/a-woman-s-face-10658350/', 'Pexels')}, recortada.</p>
        </div>
      </div>
    </section>
  );
}
