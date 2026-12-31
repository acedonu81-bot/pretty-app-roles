import { useEffect, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const COSAS: { id: string; que: string; suma: number; si: string }[] = [
  { id: 'discurso', que: 'Discurso de 40 minutos', suma: -22, si: 'Con el discurso largo, los del fondo han pedido el abrigo en la segunda diapositiva.' },
  { id: 'mesas', que: 'Sentarlos por departamentos', suma: -12, si: 'Por departamentos hablan de trabajo. Lo mismo que ayer, pero con corbata.' },
  { id: 'alto', que: 'Música a tope en la cena', suma: -18, si: 'Con la música a tope en la cena no se oyen y se van a fumar. Algunos no vuelven.' },
  { id: 'autobus', que: 'Autobús de vuelta a las dos', suma: 24, si: 'Con el autobús nadie mira la hora ni el precio del taxi.' },
  { id: 'dj', que: 'Un DJ que mira a la gente', suma: 20, si: 'El DJ ha visto que cantaban las antiguas y no ha soltado eso en una hora.' },
  { id: 'comer', que: 'Algo de comer a las doce', suma: 14, si: 'Los bocadillos de las doce han parado a los que se iban a cenar otra vez.' },
];

/** Una fiesta de cien personas: cada decisión echa o retiene gente, y se oye cuánta queda. */
export default function QuedanALaUna({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'quedan_a_la_una');
  const [puestas, setPuestas] = useState<string[]>(['discurso', 'mesas']);
  const [ultima, setUltima] = useState('discurso');
  const quedan = Math.max(6, Math.min(97, 45 + COSAS.filter(c => puestas.includes(c.id)).reduce((s, c) => s + c.suma, 0)));
  const fuerza = Math.max(0.05, (quedan / 97) ** 1.5);
  useEffect(() => { volumen('gente', fuerza); }, [fuerza, volumen]);
  const toca = (id: string) => { setUltima(id); setPuestas(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id])); };
  const u = COSAS.find(c => c.id === ultima)!;
  return (
    <MarcoPieza zona={zona} color="#7C2D12" foto="fiestaemp-3" alt="Tres hombres con esmoquin y pajarita, cada uno con una copa de champán" pos="50% 45%" titulo="¿Cuántos quedan a la una?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-1 text-5xl sm:text-8xl font-black tabular-nums leading-tight" style={{ background: '#FFD84D', color: '#161412' }}>{quedan}<span className="text-lg sm:text-3xl"> de 100</span></p>}
      creditos={<>Es un juego: los números son nuestros, no de un estudio. Gente de verdad en una fiesta, grabada por craigsmith en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/formal-tuxedos-red-black-and-blue" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La fiesta empezó a las nueve con cien personas. Pon y quita.</p>
      <div className="grid sm:grid-cols-2 gap-2 mt-4">{COSAS.map(c => { const si = puestas.includes(c.id); return (
        <button key={c.id} type="button" aria-pressed={si} onClick={() => toca(c.id)} className="text-left px-4 py-3 text-base font-black" style={si ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{c.que}</button>); })}</div>
      <p className="text-lg sm:text-xl leading-snug mt-4 min-h-[5.5rem]" aria-live="polite"><b style={{ color: '#FFD84D' }}>A la una quedan {quedan}.</b> {puestas.includes(ultima) ? u.si : `Sin eso, ${u.suma < 0 ? 'mejor. Se han quedado unos cuantos más' : 'peor. Se han ido unos cuantos antes'}.`}</p>
      <div className="mt-2"><button type="button" onClick={() => (suena ? callar() : void poner([{ id: 'gente', src: '/sounds/guias/quedan-gente.mp3', volumen: fuerza }]))} className="px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Silencio' : 'Oír la sala a la una'}</button></div>
    </MarcoPieza>
  );
}
