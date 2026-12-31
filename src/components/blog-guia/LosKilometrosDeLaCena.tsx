import { useState } from 'react';
import { Footprints } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

/** Kilómetros por carretera desde Manresa, OSRM, 31 dic 2026. */
const PUEBLOS = [
  { km: 6.3, nombre: 'Sant Fruitós' }, { km: 9.8, nombre: 'Santpedor' }, { km: 16.1, nombre: 'Súria' }, { km: 25.1, nombre: 'Montserrat' },
  { km: 31.1, nombre: 'Cardona' }, { km: 50.3, nombre: 'Vic' }, { km: 60.4, nombre: 'Barcelona' },
];
const TOPE = 64;
/** Tres platos por comensal, tres platos en cada viaje; se sirve y se recoge. Cada viaje es ida y vuelta. */
const PLATOS = 3, EN_LA_MANO = 3;
const kmCena = (invitados: number, metros: number) => (Math.ceil((invitados * PLATOS) / EN_LA_MANO) * 2 * metros * 2) / 1000;
const coma = (n: number) => n.toFixed(1).replace('.', ',');
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Lo que anda el equipo de sala según lo lejos que esté la cocina, medido en pueblos del Bages. */
export default function LosKilometrosDeLaCena({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'km_cena');
  const [metros, setMetros] = useState(35);
  const [invitados, setInvitados] = useState(120);
  const [equipo, setEquipo] = useState(8);
  const km = kmCena(invitados, metros);
  const llega = [...PUEBLOS].reverse().find(p => p.km <= km);
  const cada = km / equipo;
  const dice = metros > 60 ? 'Pide una mesa de apoyo cerca de los invitados, tapada y con luz. Los platos sucios esperan allí y el equipo anda la mitad.'
    : cada > 3 ? 'Es mucho andar con la bandeja llena, y se nota en el postre. Con dos personas más, el servicio no se cae.'
      : cada > 1.5 ? 'Se hace bien si el camino es llano y está iluminado. Mira que no haya escalones entre la cocina y las mesas.'
        : 'Cocina cerca y equipo descansado. El plato llega caliente a la última mesa.';
  return (
    <MarcoPieza zona={zona} color="#3F6212" foto="camman-1" alt="Un camarero con tres platos en las manos entra en un comedor lleno" pos="45% 50%" titulo="¿Cuánto anda tu cena?"
      sobre={<p className="absolute left-0 bottom-0 flex items-center gap-3 px-4 py-2 font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}><Footprints /><span className="text-3xl sm:text-5xl">{coma(km)} km</span></p>}
      creditos={<>La cuenta es nuestra: tres platos por invitado, tres platos en cada viaje, servir y recoger. No cuenta el pan, el vino ni el café. Distancias por carretera desde Manresa, según OpenStreetMap. Pasos en grava de {enlace('https://freesound.org/people/jedg/sounds/505831/', 'jedg')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/waiter-carrying-plates-with-salad-25809277/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En una masía del Bages la cocina suele estar en la casa y las mesas, en el jardín. Alguien anda ese camino toda la noche.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="km-metros"><span>De la cocina a las mesas</span><span className="tabular-nums">{metros} m</span></label>
      <input id="km-metros" type="range" min={5} max={120} step={5} value={metros} aria-valuetext={`${metros} metros`} onChange={e => setMetros(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="km-inv"><span>Invitados</span><span className="tabular-nums">{invitados}</span></label>
      <input id="km-inv" type="range" min={30} max={250} step={5} value={invitados} onChange={e => setInvitados(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="km-eq"><span>Camareros</span><span className="tabular-nums">{equipo}</span></label>
      <input id="km-eq" type="range" min={2} max={20} value={equipo} onChange={e => setEquipo(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="relative h-16 mt-6 mx-2" aria-hidden>
        <span className="absolute left-0 right-0 top-6 h-1.5" style={{ background: '#fff', opacity: 0.35 }} />
        <span className="absolute left-0 top-6 h-1.5 transition-[width] duration-300" style={{ width: `${Math.min(100, (km / TOPE) * 100)}%`, background: '#FFD84D' }} />
        {PUEBLOS.map(p => <span key={p.nombre} className="absolute top-[1.15rem] h-4 w-4 rounded-full -translate-x-1/2" style={{ left: `${(p.km / TOPE) * 100}%`, background: p.km <= km ? '#FFD84D' : '#fff', boxShadow: '0 0 0 3px #3F6212' }} />)}
        <span className="absolute top-10 left-0 text-xs font-bold">Manresa</span><span className="absolute top-10 text-xs font-bold -translate-x-1/2" style={{ left: `${(25.1 / TOPE) * 100}%` }}>Montserrat</span><span className="absolute top-10 right-0 text-xs font-bold">Barcelona</span>
      </div>
      <div aria-live="polite" className="mt-2 min-h-[10rem]">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{km > 60.4 ? 'Han pasado de Barcelona' : llega ? `Como ir andando de Manresa a ${llega.nombre}` : 'Un paseo por Manresa'}</p>
        <p className="text-lg leading-snug font-bold mt-1">Cada uno hace {coma(cada)} km solo con los platos. {dice}</p>
      </div>
      <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'pasos', src: '/sounds/guias/pasos-grava.mp3', volumen: 1 }])} className="self-start px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Parar' : 'Oír el camino'}</button>
    </MarcoPieza>
  );
}
