import { useState } from 'react';
import { Play, Speaker, Square, Users } from 'lucide-react';
import { useMezcla } from './useMezcla';

const GENTE = [{ n: 40, voz: 0.25 }, { n: 120, voz: 0.6 }, { n: 300, voz: 1.1 }];
const EQUIPOS = [
  { nombre: 'Un altavoz', lleva: 'Uno de 12 pulgadas en un trípode', altos: 0.3, bajos: 0 },
  { nombre: 'Dos altavoces', lleva: 'La pareja, uno a cada lado', altos: 0.55, bajos: 0.12 },
  { nombre: 'Dos y graves', lleva: 'La pareja con un subgrave debajo de cada uno', altos: 0.7, bajos: 0.8 },
  { nombre: 'Con refuerzo', lleva: 'Lo anterior y otra pareja a mitad de sala', altos: 1, bajos: 1 },
];
const PIDE = [1, 2, 3];

/** Un mismo tema por cuatro equipos y con tres públicos distintos. Es una simulación y se dice. */
export default function PruebaElEquipo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'prueba_el_equipo');
  const [g, setG] = useState(1);
  const [e, setE] = useState(0);
  const src = '/sounds/guias/equipo-tema.mp3';
  const pistas = (gi = g, ei = e) => [
    { id: 'altos', src, volumen: EQUIPOS[ei].altos, filtro: { tipo: 'highpass' as const, hz: 140 } },
    { id: 'bajos', src, volumen: EQUIPOS[ei].bajos, filtro: { tipo: 'lowpass' as const, hz: 140 } },
    { id: 'gente', src: '/sounds/guias/fiesta-gente.mp3', volumen: GENTE[gi].voz },
  ];
  const cambiar = (gi: number, ei: number) => {
    setG(gi); setE(ei);
    if (!suena) { void poner(pistas(gi, ei)); return; }
    pistas(gi, ei).forEach(p => volumen(p.id, p.volumen));
  };
  const falta = PIDE[g] - e;
  return (
    <section ref={zona} aria-labelledby="pieza" className="grid lg:grid-cols-[1fr_1.35fr]" style={{ background: '#3F6212', color: '#fff' }}>
      <figure className="relative min-h-[14rem] lg:min-h-[36rem] order-last lg:order-none"><img src="/images/blog/guias/sonido-2.jpg" alt="Mesa y equipo de sonido bajo la carpa de un circo" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></figure>
      <div className="px-4 sm:px-10 py-10 lg:py-14 lg:pr-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">¿Con qué equipo se oye?</h2>
        <p className="text-lg mt-3 mb-6">Escúchalo desde el centro de la sala. Cambia el equipo y la gente sin parar la música.</p>
        <div className="flex gap-2 mb-6" role="group" aria-label="Cuánta gente hay">{GENTE.map((x, i) => (
          <button key={x.n} type="button" aria-pressed={g === i} onClick={() => cambiar(i, e)} className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-lg font-black" style={{ border: '2px solid #fff', background: g === i ? '#fff' : 'transparent', color: g === i ? '#3F6212' : '#fff' }}><Users size={18} /> {x.n}</button>))}</div>
        <div role="group" aria-label="Equipo">{EQUIPOS.map((x, i) => (
          <button key={x.nombre} type="button" aria-pressed={e === i} onClick={() => cambiar(g, i)} className="flex items-center gap-4 w-full px-4 py-3.5 text-left" style={{ borderTop: '1px solid rgba(255,255,255,.4)', background: e === i ? '#FFD84D' : 'transparent', color: e === i ? '#161412' : '#fff' }}>
            <Speaker size={18 + i * 6} className="shrink-0" /><span><span className="block text-xl font-black">{x.nombre}</span><span className="block text-base">{x.lleva}</span></span></button>))}</div>
        <p className="text-xl sm:text-2xl font-black leading-snug min-h-[6rem] mt-5" aria-live="polite">{falta === 0 ? `Es lo suyo para ${GENTE[g].n} personas. Se oye y se nota en el pecho.` : falta > 0 ? (falta === 1 ? 'Se queda justo. Al fondo solo oirán el golpe y a sus amigos hablando.' : 'No llega. La gente tapa la música y te lo dirán a ti.') : 'Sobra equipo. Cargas el doble y el cliente no lo va a notar.'}</p>
        <button type="button" onClick={() => (suena ? callar() : void poner(pistas()))} className="mt-3 inline-flex items-center gap-3 px-7 py-4 text-xl font-black" style={{ background: '#fff', color: '#3F6212' }}>{suena ? <><Square size={20} fill="currentColor" /> Parar</> : <><Play size={22} fill="currentColor" /> Probar</>}</button>
        <p className="text-xs mt-6">Simulación para notar la diferencia: lo que hace falta de verdad depende del sitio y de si es al aire libre. Tema de <a className="underline" href="https://freesound.org/s/729623/" target="_blank" rel="noopener noreferrer">hardcore scm</a> y público de <a className="underline" href="https://freesound.org/people/timothyd4y/sounds/472606/" target="_blank" rel="noopener noreferrer">timothyd4y</a>, CC0. Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Breminale_(2015)-06.jpg" target="_blank" rel="noopener noreferrer">Jocian</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
      </div>
    </section>
  );
}
