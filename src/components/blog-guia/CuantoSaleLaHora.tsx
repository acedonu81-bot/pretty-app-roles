import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CONVENIO, URL_CONVENIO } from '@/data/convenioDiscoteca';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const FIJO = parseFloat(CONVENIO.rrpp.dia.replace(',', '.'));
const RATOS: [string, string, number][] = [
  ['puerta', 'Estar en la puerta', 4], ['mensajes', 'Contestar mensajes', 2.5], ['historias', 'Grabar y subir historias', 1],
  ['perdidos', 'Buscar a los que se pierden', .5], ['cuentas', 'Cuadrar la lista el domingo', 1], ['vuelta', 'Ir y volver a casa', 1],
];
const TRATO = 2;
const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;
const horas = (n: number) => `${String(n).replace('.', ',')} h`;

/** Lo que se cobra por noche, repartido entre todas las horas que se trabajan de verdad. */
export default function CuantoSaleLaHora({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'sale_la_hora');
  const [puestos, setPuestos] = useState<string[]>(['puerta']);
  const [fijo, setFijo] = useState(true);
  const [gente, setGente] = useState(40);
  const h = RATOS.filter(r => puestos.includes(r[0])).reduce((s, r) => s + r[2], 0), cobra = fijo ? FIJO : gente * TRATO, sale = h ? cobra / h : 0;
  const pon = (id: string) => { sonar('/sounds/guias/movil-vibra.mp3'); setPuestos(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id])); };
  const todos = puestos.length === RATOS.length;
  const am = { background: '#FFD84D', color: '#161412' }, gris = { background: 'rgba(255,255,255,.16)', color: '#fff' };
  return (
    <MarcoPieza zona={zona} color="#831843" foto="rrppco-movil" alt="Una mano levanta un móvil en una sala con luces" pos="50% 62%" titulo="¿A cuánto te sale la hora?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-4xl sm:text-6xl font-black tabular-nums" style={am}>{eur(sale)}<span className="text-lg sm:text-2xl"> la hora</span></p>}
      creditos={<>El fijo es el mínimo por día suelto del {enlace(URL_CONVENIO, 'convenio estatal de discotecas')}, en bruto, tablas de 2026. La comisión de {TRATO} € por persona y las horas de cada tarea son un ejemplo. Vibración de {enlace('https://freesound.org/s/242173/', 'HarryPeeks')}. Foto: {enlace('https://www.pexels.com/photo/person-holding-smartphone-3585077/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Marca todo lo que haces para una noche, no solo lo que se ve.</p>
      <div className="flex gap-2 mt-4" role="group" aria-label="Cómo cobras">
        <button type="button" aria-pressed={fijo} onClick={() => { medir(); setFijo(true); }} className="px-4 py-3 text-base font-black" style={fijo ? am : gris}>Fijo, {eur(FIJO)}</button>
        <button type="button" aria-pressed={!fijo} onClick={() => { medir(); setFijo(false); }} className="px-4 py-3 text-base font-black" style={fijo ? gris : am}>A comisión</button>
      </div>
      {!fijo && <label className="block text-base font-bold mt-3">Entran {gente} de los tuyos, a {TRATO} €: {eur(cobra)}
        <input type="range" min={0} max={120} value={gente} onChange={e => setGente(+e.target.value)} className="w-full h-9 accent-[#FFD84D]" /></label>}
      <div className="grid sm:grid-cols-2 gap-2 mt-4">
        {RATOS.map(([id, que, n]) => { const ya = puestos.includes(id); return (
          <button key={id} type="button" aria-pressed={ya} onClick={() => pon(id)} className="flex items-center gap-2 px-3 py-3 text-left text-base font-bold leading-tight" style={ya ? { background: '#fff', color: '#831843' } : gris}>{ya ? <Check aria-hidden className="shrink-0" size={20} /> : <Plus aria-hidden className="shrink-0" size={20} />}<span className="flex-1">{que}</span><span>{horas(n)}</span></button>); })}
      </div>
      <div aria-live="polite" className="min-h-[6.5rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{h ? `${horas(h)} por ${eur(cobra)}` : 'No has marcado nada'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{todos ? 'Esto es lo que ganas de verdad. Con este número se negocia, no con el de la noche.' : puestos.length < 2 ? 'Así contado parece un chollo. Sigue marcando.' : 'Todavía te dejas algo.'}</p>
      </div>
    </MarcoPieza>
  );
}
