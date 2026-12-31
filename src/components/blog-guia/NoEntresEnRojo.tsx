import { useEffect, useRef, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const PULSO = 60 / 124;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const mezcla = (g: number) => {
  const cal = g <= 5 ? 0 : Math.min(1, (g - 5) / 2), rota = g <= 7 ? 0 : Math.min(1, (g - 7) / 2);
  return { limpia: 1 - cal, caliente: cal * (1 - rota), rota };
};

/** Subes la ganancia y la mezcla no suena más fuerte: suena rota. */
export default function NoEntresEnRojo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, segundos, suena } = useMezcla(articulo, 'no_entres_en_rojo');
  const [g, setG] = useState(4);
  const [luces, setLuces] = useState(0);
  const gRef = useRef(g);
  gRef.current = g;
  useEffect(() => { if (suena) Object.entries(mezcla(g)).forEach(([k, v]) => volumen(k, v * 0.8)); }, [g, suena, volumen]);
  useEffect(() => {
    if (!suena) { setLuces(0); return; }
    let id = 0;
    const paso = () => {
      const golpe = 1 - ((segundos() / PULSO) % 1);
      setLuces(Math.min(12, Math.round(gRef.current * 1.25 + golpe * 2.2 - 1)));
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [suena, segundos]);
  const m = mezcla(g);
  const [cabeza, dice] = m.rota > 0.4 ? ['Rojo fijo', 'El bombo ya no pega, raspa. El técnico está bajando el volumen general para proteger los altavoces, así que ahora suenas peor y además más flojo.']
    : m.caliente > 0.4 ? ['Toca el rojo', 'En los cascos casi no lo notas. En la sala los agudos cansan y la gente se va a la barra sin saber por qué.']
      : g < 3 ? ['Vas corto', 'Limpio, pero el técnico tiene que subirte y sube también el ruido. Un poco más.'] : ['Verde y algún naranja', 'Aquí se trabaja. Si la pista pide más, díselo al técnico: el volumen de la sala lo lleva él.'];
  return (
    <MarcoPieza zona={zona} color="#BE123C" foto="codigodj-2" alt="La mano de un DJ en los mandos de una mesa, con luz naranja" pos="50% 70%" titulo="No entres en rojo"
      sobre={<div className="absolute right-4 bottom-4 top-4 flex flex-col-reverse gap-1 w-10 sm:w-14" role="img" aria-label="Luces de nivel de la mesa">{Array.from({ length: 12 }, (_, i) => <span key={i} className="flex-1" style={{ background: i > 9 ? '#FF1744' : i > 7 ? '#FFB300' : '#22E06B', opacity: i < luces ? 1 : 0.2 }} />)}</div>}
      creditos={<>Las tres versiones están igualadas de volumen a propósito, para que oigas solo el daño. Loop de {enlace('https://freesound.org/people/FlavioConcini/sounds/843613/', 'FlavioConcini')}, en Freesound (CC0), pasado de ganancia por nosotros. Foto: {enlace('https://www.pexels.com/photo/close-up-of-dj-mixing-music-at-nightclub-41261314/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Son las dos, la pista está llena y la mano se va sola al mando de la ganancia. Dale al play y súbelo.</p>
      <button type="button" onClick={() => (suena ? callar() : void poner((['limpia', 'caliente', 'rota'] as const).map(id => ({ id, src: `/sounds/guias/mezcla-${id}.mp3`, volumen: m[id] * 0.8 }))))} className="self-start px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Parar' : 'Dale al play'}</button>
      <label className="flex justify-between text-base font-bold mt-6" htmlFor="rojo-g"><span>Ganancia</span><span className="tabular-nums">{String(g).replace('.', ',')} de 10</span></label>
      <input id="rojo-g" type="range" min={1} max={10} step={0.5} value={g} aria-valuetext={`${String(g).replace('.', ',')} de 10, ${cabeza}`} onChange={e => setG(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div aria-hidden className="flex h-2 mt-1"><span style={{ width: '50%', background: '#22E06B' }} /><span style={{ width: '20%', background: '#FFB300' }} /><span className="flex-1" style={{ background: '#fff' }} /></div>
      <div aria-live="polite" className="min-h-[10rem] mt-6">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{cabeza}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice}</p>
      </div>
    </MarcoPieza>
  );
}
