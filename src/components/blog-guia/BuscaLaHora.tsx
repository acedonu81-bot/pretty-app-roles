import { useState } from 'react';
import { FileText, Mail, MessageCircle, Phone, StickyNote, type LucideIcon } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const SITIOS: { id: string; nombre: string; Icon: LucideIcon; minutos: number; pone: string }[] = [
  { id: 'wa', nombre: 'El grupo de WhatsApp', Icon: MessageCircle, minutos: 6, pone: '143 mensajes. Entre dos fotos del menú: «Contad con nosotros a las cinco». Es de marzo.' },
  { id: 'correo', nombre: 'El correo', Icon: Mail, minutos: 4, pone: '«Presupuesto_v3_DEFINITIVO_bueno.pdf». Montaje: 18:30.' },
  { id: 'nota', nombre: 'El papel de la nevera', Icon: StickyNote, minutos: 2, pone: '«Catering 5 y media??». Es tu letra. Los dos interrogantes también.' },
  { id: 'hoja', nombre: 'El Excel de tu cuñada', Icon: FileText, minutos: 5, pone: 'Necesitas permiso para abrirlo. Se lo has pedido. Está en el dentista.' },
  { id: 'llamada', nombre: 'Llamar al catering', Icon: Phone, minutos: 9, pone: '«Eso lo lleva mi compañera, que hoy libra. ¿Le digo que te llame?»' },
];
const PARTE = [
  { quien: 'Catering', hora: '17:30', nota: 'Entra por el patio' },
  { quien: 'Sonido', hora: '16:00', nota: 'Necesita dos enchufes' },
  { quien: 'Fotógrafa', hora: '18:15', nota: 'Come con el equipo' },
  { quien: 'DJ', hora: '20:00', nota: 'Prueba antes de que entre gente' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** ¿A qué hora llega el catering? Está en cinco sitios y en ninguno pone lo mismo. */
export default function BuscaLaHora({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'busca_la_hora');
  const [vistos, setVistos] = useState<string[]>([]);
  const [parte, setParte] = useState(false);
  const minutos = SITIOS.filter(s => vistos.includes(s.id)).reduce((n, s) => n + s.minutos, 0);
  const ultimo = SITIOS.find(s => s.id === vistos[vistos.length - 1]);
  const abre = (id: string) => { sonar('/sounds/guias/movil-mesa.mp3'); setVistos(v => [...v.filter(x => x !== id), id]); };
  return (
    <MarcoPieza zona={zona} color="#3730A3" foto="provs-2" alt="Unas manos buscan un mensaje en el móvil, con un café al lado" pos="50% 60%" titulo="¿A qué hora llega el catering?" derecha
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black tabular-nums text-2xl sm:text-4xl" style={{ background: parte ? '#FFD84D' : '#FECDD3', color: '#161412' }}>{parte ? '3 segundos' : `${minutos} min buscando`}</p>}
      creditos={<>La boda es un ejemplo y los minutos, a ojo. Vibración de {enlace('https://freesound.org/people/SpliceSound/sounds/369839/', 'SpliceSound')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/person-holding-white-android-smartphone-5053765/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Lo tienes apuntado. Seguro. Búscalo.</p>
      {parte ? (
        <table className="w-full mt-5 text-left"><caption className="text-left text-xl font-black mb-2" style={{ color: '#FFD84D' }}>El sábado, en una hoja</caption><tbody>{[...PARTE].sort((a, b) => a.hora.localeCompare(b.hora)).map(x => (
          <tr key={x.quien} style={{ borderTop: '1px solid rgba(255,255,255,.4)', background: x.quien === 'Catering' ? '#FFD84D' : undefined, color: x.quien === 'Catering' ? '#161412' : undefined }}>
            <td className="py-3 pl-2 pr-3 text-2xl font-black tabular-nums">{x.hora}</td><th scope="row" className="pr-3 text-lg font-black">{x.quien}</th><td className="text-base pr-2">{x.nota}</td>
          </tr>))}</tbody></table>
      ) : (
        <ul className="mt-5">{SITIOS.map(({ id, nombre, Icon, minutos: m }) => {
          const ya = vistos.includes(id);
          return (
            <li key={id} style={{ borderTop: '1px solid rgba(255,255,255,.4)' }}>
              <button type="button" onClick={() => abre(id)} className="w-full flex items-center gap-3 py-3 text-left text-lg font-black"><Icon aria-hidden className="shrink-0" /><span className="flex-1">{nombre}</span><span className="text-base" style={{ color: ya ? '#FFD84D' : '#fff' }}>{ya ? `${m} min` : 'Mirar'}</span></button>
            </li>);
        })}</ul>
      )}
      <div aria-live="polite" className="min-h-[8rem] mt-5">
        {parte ? <p className="text-lg leading-snug font-bold">Las cinco y media. El papel de la nevera tenía razón, pero no te fiabas. Una hoja, una hora por persona y la misma para todos.</p>
          : ultimo ? <p className="text-lg leading-snug font-bold">{ultimo.pone}</p> : <p className="text-lg leading-snug">Cinco sitios donde mirar. Empieza por el que quieras.</p>}
        {!parte && vistos.length > 2 && <p className="text-lg leading-snug mt-2">Llevas {minutos} minutos y ninguno dice lo mismo que otro.</p>}
      </div>
      <button type="button" onClick={() => { if (parte) setVistos([]); setParte(!parte); }} className="self-start px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{parte ? 'Volver a perderla' : 'Ver una sola hoja'}</button>
    </MarcoPieza>
  );
}
