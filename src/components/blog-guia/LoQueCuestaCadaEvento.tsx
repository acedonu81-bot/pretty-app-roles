import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const euros = (n: number) => `${n.toLocaleString('es-ES', { maximumFractionDigits: n < 10 ? 2 : 0 })} €`;

/** Lo que te cuesta conseguir cada evento, pagando por contacto o pagando una cuota. Los números los pone el dueño del camión. */
export default function LoQueCuestaCadaEvento({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cuesta_cada_evento');
  const [modo, setModo] = useState<'contacto' | 'cuota'>('contacto');
  const [contacto, setContacto] = useState(20);
  const [cierras, setCierras] = useState(2);
  const [cuota, setCuota] = useState(15);
  const [eventos, setEventos] = useState(1);
  const cada = modo === 'contacto' ? (contacto * 10) / cierras : cuota / eventos;
  const cambia = (m: typeof modo) => { setModo(m); sonar('/sounds/guias/caja.mp3'); };
  const rango = (texto: string, v: number, set: (n: number) => void, min: number, max: number) => (
    <label className="block text-lg font-black mt-2">{texto}
      <input type="range" min={min} max={max} value={v} onChange={e => set(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
  );
  return (
    <MarcoPieza zona={zona} color="#B45309" foto="publicartruck-3" alt="Un food truck amarillo aparcado junto a la carretera, con palmeras detrás" pos="70% 60%" titulo="¿Cuánto te cuesta cada evento?" derecha
      creditos={<>Los números son los tuyos. Muévelos hasta que se parezcan a tu último año. Caja registradora grabada por SoundCollectah en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Delicious_Kitchen_Food_Truck_(16114608568).jpg" target="_blank" rel="noopener noreferrer">Paul Sableman</a>, CC BY 2.0.</>}>
      <div className="flex mt-4" role="group" aria-label="Cómo pagas">{([['contacto', 'Pago por contacto'], ['cuota', 'Pago una cuota']] as const).map(([id, t]) => (
        <button key={id} type="button" aria-pressed={modo === id} onClick={() => cambia(id)} className="flex-1 px-3 py-3 text-base sm:text-lg font-black" style={modo === id ? { background: '#FFD84D', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{t}</button>))}</div>
      <div className="mt-3 min-h-[9.5rem]">
        {modo === 'contacto' ? <>{rango(`Cada contacto: ${contacto} €`, contacto, setContacto, 5, 60)}{rango(`De cada diez, cierras ${cierras === 1 ? 'uno' : cierras}`, cierras, setCierras, 1, 10)}</>
          : <>{rango(`La cuota: ${cuota} € al mes`, cuota, setCuota, 5, 100)}{rango(`Te salen ${eventos === 1 ? 'un evento' : `${eventos} eventos`} al mes`, eventos, setEventos, 1, 8)}</>}
      </div>
      <div className="mt-2 min-h-[9rem]" aria-live="polite">
        <p className="text-5xl sm:text-7xl font-black leading-none" style={{ color: '#FFD84D' }}>{euros(cada)}</p>
        <p className="text-lg sm:text-xl leading-snug mt-2">{modo === "contacto" ? (cierras === 10 ? "por evento conseguido. Si los cierras todos, enséñanos cómo." : `por evento conseguido. ${cierras === 9 ? "El que no cerraste también lo pagaste" : `Los ${10 - cierras} que no cerraste también los pagaste`}, contestara o no.`) : 'por evento conseguido. Ojo: el mes que no sale ninguno, la cuota se paga igual.'}</p>
      </div>
    </MarcoPieza>
  );
}
