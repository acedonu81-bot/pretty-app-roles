import { useState } from 'react';
import { useSonidos } from './useSonidos';

type Via = 'directorio' | 'portal' | 'agencia' | 'redes' | 'conocidos';
const VIAS: Record<Via, { nombre: string; si: string; ojo: string }> = {
  directorio: { nombre: 'Un directorio', si: 'Ves precio y trabajos antes de escribir, y con un mensaje llegas a varios.', ojo: 'En un pueblo pequeño puede haber pocos.' },
  portal: { nombre: 'Un portal de bodas', si: 'Hay muchos y todos han hecho bodas.', ojo: 'Los paquetes son largos. Mira qué te sobra.' },
  agencia: { nombre: 'Una agencia', si: 'Llamas una vez y se ocupa otro. Si el DJ se pone malo, mandan a alguien.', ojo: 'Pagas también a la agencia, y pregunta quién va a ir.' },
  redes: { nombre: 'Instagram', si: 'Le ves pinchar de verdad, con gente delante.', ojo: 'Prepárate para escribir a diez y que contesten cuatro.' },
  conocidos: { nombre: 'Preguntar a un amigo', si: 'Ya le han visto trabajar. No hay reseña mejor.', ojo: 'Si ese sábado no puede, vuelves al principio.' },
};
const ORDEN = Object.keys(VIAS) as Via[];
type Puntos = Record<Via, number>;
const p = (directorio: number, portal: number, agencia: number, redes: number, conocidos: number): Puntos => ({ directorio, portal, agencia, redes, conocidos });
const FIESTAS = [
  { id: 'cumple', nombre: 'Un cumpleaños', puntos: p(3, -2, 0, 1, 2), alt: 'Pared con globos de colores y un cartel de feliz cumpleaños' },
  { id: 'boda', nombre: 'Una boda', puntos: p(2, 4, 1, 0, 2), alt: 'Dos personas brindan sobre una mesa puesta' },
  { id: 'empresa', nombre: 'La empresa', puntos: p(2, -3, 4, 0, 1), alt: 'Cinco personas vestidas de fiesta charlan en un sofá' },
  { id: 'grande', nombre: 'Más de 300 personas', puntos: p(2, -3, 4, 1, 0), alt: 'Una sala llena de gente con humo y luces rojas' },
];
const MANDA = [
  { id: 'precio', nombre: 'Comparar precios', puntos: p(3, 2, -3, -1, 0) },
  { id: 'nada', nombre: 'No ocuparme', puntos: p(0, 0, 5, -3, 0) },
  { id: 'verlo', nombre: 'Verle pinchar antes', puntos: p(2, 0, -2, 4, 2) },
  { id: 'fiar', nombre: 'Que no me falle', puntos: p(1, 1, 2, -2, 4) },
];

/** Dices qué fiesta es y qué te importa, y las cinco maneras de encontrar DJ se ordenan solas. No siempre gana la nuestra. */
export default function QuienTeLoBusca({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'quien_lo_busca');
  const [fiesta, setFiesta] = useState(FIESTAS[0]);
  const [manda, setManda] = useState(MANDA[0]);
  const orden = [...ORDEN].sort((a, b) => fiesta.puntos[b] + manda.puntos[b] - fiesta.puntos[a] - manda.puntos[a]);
  const [primera, ...resto] = orden;
  const boton = (activo: boolean) => ({ background: activo ? '#161412' : 'rgba(255,255,255,.35)', color: activo ? '#FFD84D' : '#161412' });
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#FB923C', color: '#161412' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-28 sm:h-80 lg:h-auto overflow-hidden" style={{ background: '#7C2D12' }}>
          {FIESTAS.map(f => <img key={f.id} src={`/images/blog/guias/busca-${f.id}.jpg`} alt={f === fiesta ? f.alt : ''} loading={f === FIESTAS[0] ? undefined : 'lazy'} className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300" style={{ opacity: f === fiesta ? 1 : 0 }} />)}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-2xl sm:text-5xl font-black leading-tight">¿Por dónde empiezas a buscar?</h2>
          <p className="text-base font-bold mt-3 mb-2">Es para</p>
          <div className="grid grid-cols-2 gap-1" role="group" aria-label="Qué fiesta es">{FIESTAS.map(f => (
            <button key={f.id} type="button" aria-pressed={f === fiesta} onClick={() => { setFiesta(f); sonar(`/sounds/guias/busca-${f.id}.mp3`, { volumen: 0.8 }); }} className="py-2.5 px-2 text-base font-black" style={boton(f === fiesta)}>{f.nombre}</button>))}</div>
          <p className="text-base font-bold mt-3 mb-2">Y lo que más me importa es</p>
          <div className="grid grid-cols-2 gap-1" role="group" aria-label="Qué te importa">{MANDA.map(m => (
            <button key={m.id} type="button" aria-pressed={m === manda} onClick={() => { setManda(m); callar(); }} className="py-2.5 px-2 text-base font-black" style={boton(m === manda)}>{m.nombre}</button>))}</div>
          <div className="mt-5" aria-live="polite">
            <p className="text-3xl sm:text-5xl font-black leading-tight">{VIAS[primera].nombre}</p>
            <p className="text-lg sm:text-xl leading-snug mt-1 min-h-[6rem] sm:min-h-[5rem]">{VIAS[primera].si} <b>{VIAS[primera].ojo}</b></p>
          </div>
          <ol start={2} className="mt-3 text-base sm:text-lg font-bold">{resto.map((v, i) => (
            <li key={v} className="flex gap-3 py-1.5" style={{ borderTop: '1px solid rgba(22,20,18,.35)', opacity: 1 - i * 0.12 }}><span className="tabular-nums">{i + 2}</span>{VIAS[v].nombre}</li>))}</ol>
          <p className="text-xs leading-relaxed mt-5">El orden es nuestra opinión, y XPEAK es un directorio: tenlo en cuenta. Sonidos de theuned, unfa, kyles y CVLTIV8R en Freesound (CC0). Fotos: Burst y <a className="underline" href="https://commons.wikimedia.org/wiki/Special:ListFiles/Abinayasekar357" target="_blank" rel="noopener noreferrer">Abinayasekar357</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
