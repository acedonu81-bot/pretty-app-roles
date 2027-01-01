import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Seis frases de una misma improvisación grabada y lo que dura cada una, en segundos. */
const FRASES = [1.35, 3.45, 1.7, 1.55, 1.3, 2.55], TURNO = 20;

/** Una batería de verdad y seis frases de saxo: las sueltas cuando quieres y te dice cuánto rato has dejado callado. */
export default function TocaElSaxo({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena, segundos, golpe } = useMezcla(articulo, 'toca_saxo');
  const [luz, setLuz] = useState<Record<number, number>>({});
  const [t, setT] = useState(0);
  const [nota, setNota] = useState<number | null>(null);
  const hechas = useRef<[number, number][]>([]);

  useEffect(() => {
    if (!suena) return;
    const id = setInterval(() => {
      const s = segundos(); setT(s);
      if (s >= TURNO) {
        // Parte del turno con saxo, sin contar dos veces lo que se pisa.
        let fin = 0, total = 0;
        hechas.current.sort((a, b) => a[0] - b[0]).forEach(([a, d]) => { const b = Math.min(TURNO, a + d); if (b > fin) { total += b - Math.max(a, fin); fin = b; } });
        setNota(Math.round(total / TURNO * 100)); callar();
      }
    }, 100);
    return () => clearInterval(id);
  }, [suena, segundos, callar]);

  const empieza = () => { hechas.current = []; setNota(null); setT(0); void poner([{ id: 'bateria', src: '/sounds/guias/banda-bateria.mp3', volumen: .55 }]); };
  const toca = (i: number) => {
    if (!suena) return;
    void golpe(`/sounds/guias/saxo-f${i + 1}.mp3`, 1); hechas.current.push([segundos(), FRASES[i]]);
    const k = Date.now(); setLuz(l => ({ ...l, [i]: k })); setTimeout(() => setLuz(l => l[i] === k ? { ...l, [i]: 0 } : l), FRASES[i] * 1000);
  };
  const dice = suena ? [`Quedan ${Math.max(0, Math.ceil(TURNO - t))}`, 'Toca y deja respirar.']
    : nota === null ? ['Veinte segundos tuyos', 'Hay una batería detrás. Suelta una frase cuando te apetezca.']
      : nota < 15 ? [`Has sonado el ${nota} %`, 'Casi no se te ha oído. Te pagan igual, pero la próxima suéltate.'] : nota < 65 ? [`Has sonado el ${nota} %`, 'Así se hace en un cóctel: una frase, un hueco, y la gente sigue hablando.'] : [`Has sonado el ${nota} %`, 'Muy animado y muy cansado para quien intenta charlar. Los huecos también se tocan.'];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#7F1D1D" titulo="Toca tú el saxo" pegada
      figura={
        <div className="relative w-full overflow-hidden h-56 sm:h-[30rem] lg:h-[42rem]" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/saxof-toca.jpg" alt="Un saxofonista toca de perfil con luz roja" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 40%' }} />
          <div className="absolute inset-x-0 bottom-0 h-4" style={{ background: 'rgba(255,255,255,.35)' }}><div className="h-full" style={{ width: `${suena ? Math.min(100, t / TURNO * 100) : 0}%`, background: '#FFD84D' }} /></div>
        </div>}
      creditos={<>Las seis frases salen de una misma grabación de {enlace('https://freesound.org/s/98014/', 'tc630')}, en Freesound (CC0). La batería es de {enlace('https://freesound.org/people/dearydanmusic/sounds/679506/', 'dearydanmusic')}, también CC0. Foto: {enlace('https://www.pexels.com/photo/royalty-26952977/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Son frases de un saxo real. Tú decides cuándo entra.</p>
      <div className="grid grid-cols-3 gap-2 mt-4">
        {FRASES.map((_, i) => <button key={i} type="button" aria-label={`Frase ${i + 1}`} disabled={!suena} onPointerDown={() => toca(i)} onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); toca(i); } }} className="py-6 text-3xl font-black select-none touch-manipulation disabled:opacity-50" style={luz[i] ? { background: '#fff', color: '#7F1D1D' } : am}>{i + 1}</button>)}
      </div>
      <button type="button" onClick={() => suena ? callar() : empieza()} className="flex items-center justify-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={{ background: '#fff', color: '#7F1D1D' }}>{suena ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> {nota === null ? 'Que entre la batería' : 'Otra vez'}</>}</button>
      <div aria-live="polite" className="min-h-[7.5rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
