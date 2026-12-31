import { useEffect, useState } from 'react';
import { ClipboardList, Lightbulb, Mic, UserCheck, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

type Id = 'sonido' | 'luz' | 'recepcion' | 'comida' | 'mando';
const SERVICIOS: { id: Id; nombre: string; Icon: LucideIcon; ruido: number; pasa: string }[] = [
  { id: 'sonido', nombre: 'Micro y altavoces', Icon: Mic, ruido: 0.35, pasa: 'La directora habla a pelo. Desde la cuarta fila hacia atrás nadie la oye, y el que no oye, charla.' },
  { id: 'luz', nombre: 'Luces', Icon: Lightbulb, ruido: 0.12, pasa: 'Nadie ve quién habla y las fotos del evento no sirven para nada.' },
  { id: 'recepcion', nombre: 'Recepción', Icon: UserCheck, ruido: 0.2, pasa: 'Hay cola en la puerta buscando un nombre en un papel. Empiezas media hora tarde.' },
  { id: 'comida', nombre: 'Café y comida', Icon: UtensilsCrossed, ruido: 0.2, pasa: 'A las once salen a por un café. La mitad vuelve a las doce y la otra mitad no vuelve.' },
  { id: 'mando', nombre: 'Una persona al mando', Icon: ClipboardList, ruido: 0.15, pasa: 'El catering pregunta dónde descarga, el técnico pregunta quién manda y te llaman a ti, que estás en el escenario.' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Quitas un servicio del presupuesto y la sala se llena de ruido, o se queda a oscuras. */
export default function QuitaUno({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'quita_uno');
  const [fuera, setFuera] = useState<Id[]>([]);
  const ruido = Math.min(1, 0.06 + SERVICIOS.filter(s => fuera.includes(s.id)).reduce((n, s) => n + s.ruido, 0));
  useEffect(() => { if (suena) volumen('sala', ruido); }, [ruido, suena, volumen]);
  const toca = (id: Id) => {
    setFuera(f => (f.includes(id) ? f.filter(x => x !== id) : [...f, id]));
    if (!suena) void poner([{ id: 'sala', src: '/sounds/guias/murmullo-sala.mp3', volumen: ruido }]);
  };
  const ultimo = SERVICIOS.find(s => s.id === fuera[fuera.length - 1]);
  return (
    <MarcoPieza zona={zona} color="#0F766E" foto="evcorp-2" alt="Un ponente con micrófono en el escenario de un congreso" pos="50% 45%" titulo="Quítale algo al presupuesto" apagada={fuera.includes('luz')}
      sobre={<div className="absolute left-0 right-0 bottom-0 h-3" style={{ background: 'rgba(255,255,255,.35)' }} role="img" aria-label={`Ruido en la sala: ${Math.round(ruido * 100)} de 100`}><span className="block h-full transition-[width] duration-500" style={{ width: `${ruido * 100}%`, background: ruido > 0.5 ? '#FB7185' : '#FFD84D' }} /></div>}
      creditos={<>El ruido es un ejemplo para que se entienda, no una medición. Murmullo de {enlace('https://freesound.org/people/peridactyloptrix/sounds/196099/', 'peridactyloptrix')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/speaker-at-a-business-conference-event-29708266/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Siempre hay alguien que dice «esto sobra». Quítalo tú antes, aquí, y escucha cómo se queda la sala.</p>
      <ul className="mt-5">{SERVICIOS.map(({ id, nombre, Icon }) => {
        const no = fuera.includes(id);
        return (
          <li key={id} style={{ borderTop: '1px solid rgba(255,255,255,.35)' }}>
            <button type="button" aria-pressed={!no} onClick={() => toca(id)} className="w-full flex items-center gap-3 py-3 text-left text-lg font-black">
              <Icon aria-hidden className="shrink-0" style={{ opacity: no ? 0.5 : 1 }} />
              <span className="flex-1" style={{ textDecoration: no ? 'line-through' : undefined, opacity: no ? 0.75 : 1 }}>{nombre}</span>
              <span className="px-3 py-1 text-sm" style={{ background: no ? 'transparent' : '#FFD84D', color: no ? '#fff' : '#161412', border: `1px solid ${no ? '#fff' : '#FFD84D'}` }}>{no ? 'Volver a poner' : 'Quitar'}</span>
            </button>
          </li>);
      })}</ul>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{fuera.length === 0 ? 'Todo en su sitio' : fuera.length === 5 ? 'Esto ya es una reunión' : `Sin ${ultimo?.nombre.toLowerCase()}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fuera.length === 0 ? 'La gente está sentada y escucha. Nadie se acuerda de lo que has pagado para que pase.' : fuera.length === 5 ? 'Te has quedado con cien personas de pie en una sala a oscuras. Mejor un correo.' : ultimo?.pasa}</p>
      </div>
      {suena && <button type="button" onClick={callar} className="self-start text-base font-bold underline underline-offset-4">Callar la sala</button>}
    </MarcoPieza>
  );
}
