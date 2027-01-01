import { relExterno } from '@/lib/relExterno';
import { useEffect, useState } from 'react';
import { COMUNION, MAGO } from '@/data/preciosDjFuentes';
import { useMezcla } from './useMezcla';

function consejo(edad: number, ninos: number): { quien: string; por: string; precio?: string } {
  if (edad <= 3) return { quien: 'Nadie', por: 'Con dos o tres años un señor disfrazado da más miedo que risa. Globos, merienda pronto y los padres cerca.' };
  if (edad <= 5) return ninos <= 8
    ? { quien: 'Tú y una lista de canciones', por: 'Con ocho te apañas: las sillas, las estatuas y la tarta. Guarda el dinero para el año que viene.' }
    : { quien: ninos > 18 ? 'Dos animadores' : 'Un animador', por: 'A esta edad quieren moverse, pintarse la cara y llevarse un perro de globo. Sentados aguantan poco.', precio: ninos > 18 ? undefined : COMUNION.animacion };
  if (edad <= 9) return ninos <= 18
    ? { quien: 'Un mago', por: 'Es su mejor edad. Se sientan, gritan que lo han visto y uno sale a ayudar. Y tú, mientras, sacas la tarta.', precio: MAGO.rango }
    : { quien: 'Un mago y un animador', por: 'Son muchos para tenerlos sentados toda la tarde. Primero correr, luego magia y después merienda.', precio: `${MAGO.rango} y ${COMUNION.animacion}` };
  return { quien: 'Un mago, de cerca', por: 'Con esta edad los juegos de corro les dan vergüenza. Cartas en la mano, a un palmo, y que intenten pillarle.', precio: MAGO.rango };
}

/** Edad y número de niños: se oye el jaleo que hacen y sale a quién llamar, si es que hace falta alguien. */
export default function CuantosNinosVienen({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'cuantos_ninos');
  const [edad, setEdad] = useState(7);
  const [ninos, setNinos] = useState(12);
  const fuerza = Math.max(0.06, Math.min(1, (ninos / 30) ** 1.4));
  useEffect(() => { volumen('ninos', fuerza); }, [fuerza, volumen]);
  const c = consejo(edad, ninos);
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#0E7490', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-48 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#083344' }}>
          <img src="/images/blog/guias/cumple-ninos.jpg" alt="Un niño de espaldas, delante de su tarta, con todos los invitados mirándole" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '55% 40%' }} />
          <p className="absolute left-0 bottom-0 px-4 py-2 text-lg sm:text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Cumple {edad}, vienen {ninos}</p>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">¿Cuántos niños vienen?</h2>
          <label className="block mt-4 text-lg font-black">Cumple {edad} años
            <input type="range" min={2} max={12} value={edad} onChange={e => setEdad(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <label className="block text-lg font-black">{ninos} niños
            <input type="range" min={4} max={30} value={ninos} onChange={e => setNinos(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <div className="mt-4 min-h-[13rem] sm:min-h-[12rem]" aria-live="polite">
            <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{c.quien}</p>
            <p className="text-lg sm:text-xl leading-snug mt-2">{c.por}</p>
            {c.precio && <p className="text-xl font-black mt-2">{c.precio}</p>}
          </div>
          <div className="mt-3"><button type="button" onClick={() => (suena ? callar() : void poner([{ id: 'ninos', src: '/sounds/guias/cumple-ninos.mp3', volumen: fuerza }]))} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? 'Silencio' : 'Oír cómo será la tarde'}</button></div>
          <p className="text-xs leading-relaxed mt-5">Precios orientativos: magos, de la <a className="underline" href={MAGO.url} target="_blank" rel={relExterno(MAGO.url)}>guía de Cronoshare</a>; animación, lo que se paga en una comunión según <a className="underline" href={COMUNION.url} target="_blank" rel="noopener noreferrer">Vozpópuli</a>. El consejo es nuestro. Niños de verdad grabados por Engangskameraten en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Back_view_of_a_kid_blowing_candles_at_birthday_party.jpg" target="_blank" rel="noopener noreferrer">Shixart1985</a>, CC BY 2.0.</p>
        </div>
      </div>
    </section>
  );
}
