import { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Truck } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const BULTOS = [
  { id: 'a1', nombre: 'Altavoz', kg: 17.7 }, { id: 'a2', nombre: 'Otro altavoz', kg: 17.7 }, { id: 'sub', nombre: 'Subgrave', kg: 47 },
  { id: 'mesa', nombre: 'Mesa de mezclas', kg: 12 }, { id: 'luz', nombre: 'Focos', kg: 12 }, { id: 'cable', nombre: 'Cables', kg: 10 }, { id: 'pie', nombre: 'Trípodes', kg: 6 },
];
/** De Plaza Nueva al mirador de San Nicolás, andando. Subir cargado a 3 km/h y bajar de vacío a 4,5. */
const METROS = 756, SUBE = Math.round(METROS / 50), BAJA = Math.round(METROS / 75), TOPE = 25;
const kilos = (n: number) => `${(Math.round(n * 10) / 10).toString().replace('.', ',')} kg`;
const rato = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` y ${m % 60} min` : ''}`);

/** Hay que subir el equipo a pie por el Albaicín: repartes los bultos en viajes. */
export default function SubeElEquipo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'sube_equipo');
  const [gente, setGente] = useState(2);
  const [carga, setCarga] = useState<string[]>([]);
  const [arriba, setArriba] = useState<string[]>([]);
  const [viajes, setViajes] = useState(0);
  const [andando, setAndando] = useState(false);
  const reloj = useRef<number>();
  useEffect(() => () => window.clearTimeout(reloj.current), []);

  const cabe = gente * TOPE, peso = BULTOS.filter(b => carga.includes(b.id)).reduce((s, b) => s + b.kg, 0);
  const fin = arriba.length === BULTOS.length;
  const minutos = viajes ? viajes * SUBE + (viajes - 1) * BAJA : 0;
  const pone = (id: string) => { medir(); setCarga(c => (c.includes(id) ? c.filter(x => x !== id) : [...c, id])); };
  const sube = () => {
    setAndando(true); sonar('/sounds/guias/pasos-piedra.mp3', { desde: viajes * 3 % 15 });
    reloj.current = window.setTimeout(() => { callar(); setArriba(a => [...a, ...carga]); setCarga([]); setViajes(v => v + 1); setAndando(false); }, 2600);
  };
  const otra = (g: number) => { window.clearTimeout(reloj.current); callar(); setGente(g); setCarga([]); setArriba([]); setViajes(0); setAndando(false); };
  const pasa = peso > cabe;
  const titular = fin ? `${viajes} ${viajes === 1 ? 'viaje' : 'viajes'} y ${rato(minutos)}` : andando ? 'Cuesta arriba…' : pasa ? `Te pasas: ${kilos(peso)}` : carga.length ? `Llevas ${kilos(peso)} de ${cabe}` : viajes ? `${BULTOS.length - arriba.length} bultos abajo` : '122,4 kg en la acera';
  const detalle = fin ? 'Solo en subir, sin montar nada. Con permiso para llegar en furgoneta, eso son diez minutos.'
    : pasa ? (gente === 1 && carga.includes('sub') ? 'El subgrave pesa 47 kg. Una persona sola no lo sube. Llama a alguien.' : 'Deja algo para el siguiente viaje.')
      : andando ? `${METROS} metros y 63 de desnivel. Como subir a un piso 21.` : 'Toca los bultos que subes en este viaje.';
  return (
    <MarcoPieza zona={zona} color="#8A3B12" foto="djgra-cuesta" alt="Cuesta empedrada y estrecha del Albaicín, entre una casa ocre y una pared naranja" pos="50% 80%" titulo="Sube el equipo al Albaicín"
      sobre={<div className="absolute inset-x-0 bottom-0 h-2" style={{ background: 'rgba(0,0,0,.35)' }}><div className="h-full" style={{ width: andando ? '100%' : '0%', background: '#FFD84D', transition: andando ? 'width 2.6s linear' : 'none' }} /></div>}
      creditos={<>Recorrido de Plaza Nueva a San Nicolás según {enlace('https://www.openstreetmap.org/', 'OpenStreetMap')} y altura de {enlace('https://www.opentopodata.org/datasets/eudem/', 'EU-DEM')}, de Copernicus. Altavoz {enlace('https://www.qsc.com/live-sound/products/loudspeakers/powered-loudspeakers/qsc-k2-seriestm-new/k122/', 'QSC K12.2')} y subgrave {enlace('https://qsc.com/live-sound/products/loudspeakers/active-loudspeakers/ks-series-new/ks118', 'KS118')}; los demás pesos son a ojo. Tope de 25 kg por persona, del {enlace('https://www.insst.es/documents/94886/4155701/Tema%206.%20Manipulaci%C3%B3n%20manual%20de%20cargas.pdf', 'INSST')}. Subir, a 3 km/h. Pasos de {enlace('https://freesound.org/people/Sadiquecat/sounds/811375/', 'Sadiquecat')} (CC0). Foto: {enlace('https://commons.wikimedia.org/wiki/File:Cuesta_de_Santa_In%C3%A9s.jpg', 'Urci dream')} (CC BY-SA 4.0), Cuesta de Santa Inés.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La furgoneta se queda en Plaza Nueva. La boda es arriba, en San Nicolás.</p>
      <div className="grid grid-cols-2 gap-2 mt-4">
        {[1, 2].map(g => <button key={g} type="button" aria-pressed={gente === g} onClick={() => { medir(); otra(g); }} className="py-3 text-base sm:text-lg font-black" style={gente === g ? { background: '#fff', color: '#8A3B12' } : { border: '2px solid #fff' }}>{g === 1 ? 'Voy solo' : 'Somos dos'}</button>)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
        {BULTOS.map(b => {
          const ya = arriba.includes(b.id), va = carga.includes(b.id);
          return <button key={b.id} type="button" disabled={ya || andando} aria-pressed={va} onClick={() => pone(b.id)} className="text-left px-3 py-2 leading-tight" style={{ background: va ? '#FFD84D' : ya ? 'rgba(255,255,255,.15)' : '#fff', color: ya ? '#fff' : '#161412', opacity: ya ? .6 : 1 }}><span className="block text-base font-black">{b.nombre}</span><span className="text-sm font-bold">{ya ? 'arriba' : kilos(b.kg)}</span></button>;
        })}
      </div>
      <div aria-live="polite" className="min-h-[7rem] mt-4">
        <p className="text-2xl font-black" style={{ color: pasa ? '#FECACA' : '#FFD84D' }}>{titular}</p>
        <p className="text-lg leading-snug font-bold mt-1">{detalle}</p>
      </div>
      {fin
        ? <button type="button" onClick={() => otra(gente)} className="self-start flex items-center gap-2 px-5 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw aria-hidden /> Otra vez</button>
        : <button type="button" onClick={sube} disabled={!carga.length || pasa || andando} className="self-start flex items-center gap-2 px-6 py-4 text-xl font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{andando ? <Truck aria-hidden /> : <ArrowUp aria-hidden />} Subir</button>}
    </MarcoPieza>
  );
}
