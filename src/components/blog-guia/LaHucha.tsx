import { useState } from 'react';
import { COMUNION } from '@/data/preciosDjFuentes';
import { TARIFAS, euros } from '@/data/tarifasDj';
import { useSonidos } from './useSonidos';

/** El número más alto de una horquilla: «150-250 €» son 250. */
const tope = (s: string) => Number(s.split('-').pop()!.replace(/\D/g, ''));
const CUBIERTO = tope(COMUNION.cubierto);
const COSAS = [
  { id: 'dj', nombre: 'DJ, cuatro horas', precio: TARIFAS.p75 * 4 },
  { id: 'mago', nombre: 'Mago', precio: tope(COMUNION.mago) },
  { id: 'animacion', nombre: 'Animación infantil', precio: tope(COMUNION.animacion) },
  { id: 'dulce', nombre: 'Mesa dulce', precio: tope(COMUNION.mesaDulce) },
];

/** Una hucha con lo que tienes: cada cosa que pides saca monedas y ella te dice lo que queda. */
export default function LaHucha({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'hucha');
  const [tengo, setTengo] = useState(tope(COMUNION.media));
  const [gente, setGente] = useState(0);
  const [pido, setPido] = useState<string[]>([]);
  const queda = tengo - gente * CUBIERTO - COSAS.filter(c => pido.includes(c.id)).reduce((s, c) => s + c.precio, 0);
  const saca = () => sonar('/sounds/guias/hucha-saca.mp3', { volumen: 0.8 });
  const mete = () => sonar('/sounds/guias/hucha-mete.mp3', { volumen: 0.8 });
  const frase = queda < 0 ? 'No llega. Devuelve algo o sienta a menos gente.'
    : !gente && !pido.length ? 'Empieza por la comida: es lo que más pesa.'
      : !gente ? 'Falta la comida. ¿Cuántos sois?'
        : queda < 600 ? 'Va justa. Faltan el traje, las fotos y los recordatorios.' : 'Con eso quedan el traje, las fotos y los recordatorios.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#A7D8EE', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-14 grid lg:grid-cols-2 gap-3 lg:gap-16 items-center">
        <div className="lg:order-2">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Págala con la hucha</h2>
          <div className="lg:hidden"><Cerdito queda={queda} clase="h-44 sm:h-72 mt-2" /></div>
          <p className="text-lg sm:text-2xl font-bold leading-snug mt-2 lg:mt-4 min-h-[3.2rem]" aria-live="polite">{frase}</p>
          <label className="block text-base sm:text-lg font-black"><span className="flex justify-between items-baseline">Tengo <span className="text-2xl tabular-nums">{euros(tengo)} €</span></span>
            <input type="range" min={1000} max={10000} step={100} value={tengo} onChange={e => setTengo(+e.target.value)} className="w-full mt-1 h-2 cursor-pointer" style={{ accentColor: '#1E3A8A' }} />
          </label>
          <div className="flex items-center justify-between gap-3 mt-2 py-2" style={{ borderTop: '2px solid #161412', borderBottom: '2px solid #161412' }}>
            <p className="text-lg sm:text-xl font-black leading-tight">Comida<span className="block text-sm sm:text-base font-normal">{COMUNION.cubierto} por persona</span></p>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" aria-label="Diez invitados menos" disabled={!gente} onClick={() => { setGente(g => g - 10); mete(); }} className="w-11 h-11 text-2xl font-black leading-none disabled:opacity-40" style={{ border: '2px solid #161412' }}>−</button>
              <span className="w-24 text-center text-lg sm:text-xl font-black tabular-nums" aria-live="polite">{gente} sillas</span>
              <button type="button" aria-label="Diez invitados más" disabled={gente >= 120} onClick={() => { setGente(g => g + 10); saca(); }} className="w-11 h-11 text-2xl font-black leading-none disabled:opacity-40" style={{ background: '#161412', color: '#fff' }}>+</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {COSAS.map(c => {
              const si = pido.includes(c.id);
              return <button key={c.id} type="button" aria-pressed={si} onClick={() => { setPido(p => (si ? p.filter(x => x !== c.id) : [...p, c.id])); if (si) mete(); else saca(); }} className="px-3 sm:px-4 py-2 sm:py-3 text-left font-bold leading-tight" style={{ background: si ? '#1E3A8A' : '#fff', color: si ? '#fff' : '#161412' }}>{c.nombre}<span className="block text-lg font-black tabular-nums">{c.precio} €</span></button>;
            })}
          </div>
          <p className="text-xs leading-relaxed mt-4">Usamos el precio más alto de cada horquilla, para que no te pille el toro. Precios de <a className="underline" href={COMUNION.url} target="_blank" rel="noopener noreferrer">Vozpópuli</a> y, el DJ, de las tarifas de XPEAK. Monedas grabadas por <a className="underline" href="https://freesound.org/s/467192/" target="_blank" rel="noopener noreferrer">ThunderQuads</a> y <a className="underline" href="https://freesound.org/s/323809/" target="_blank" rel="noopener noreferrer">jact878787</a> (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/piggy-bank-with-money" target="_blank" rel="noopener noreferrer">Burst</a>.</p>
        </div>
        <div className="hidden lg:block"><Cerdito queda={queda} clase="h-[38rem]" /></div>
      </div>
    </section>
  );
}

/** El importe va en la frente del cerdito, dentro de la foto. */
function Cerdito({ queda, clase }: { queda: number; clase: string }) {
  return (
    <div className={`relative overflow-hidden ${clase}`}>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-0 lg:bottom-auto lg:top-0 h-[150%] sm:h-[130%] lg:h-full aspect-[1005/900]" style={{ containerType: 'inline-size' }}>
        <img src="/images/blog/guias/hucha.jpg" alt="Una hucha de cerdito blanca con billetes enrollados encima" className="absolute inset-0 w-full h-full" />
        <p className="absolute left-[47.5%] top-[55%] -translate-x-1/2 -translate-y-1/2 font-black tabular-nums whitespace-nowrap leading-none" style={{ fontSize: '10cqw', color: queda < 0 ? '#B91C1C' : '#1E3A8A' }}>{queda < 0 ? '−' : ''}{euros(Math.abs(queda))} €</p>
      </div>
    </div>
  );
}
