import { useState } from 'react';
import { RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** `aviso` es la marca de letra explícita de Deezer, leída el 1 ene 2027. */
const PIDEN: { id: number; quien: string; tema: string; de: string; aviso: 'si' | 'no' | 'limpia'; consejo: string }[] = [
  { id: 3412534581, quien: 'Cuatro niñas a la vez', tema: 'Golden', de: 'HUNTR/X', aviso: 'no', consejo: 'La película la han visto todos. Ponla pronto y otra vez al final.' },
  { id: 2159990627, quien: 'Un primo de doce', tema: 'LALA', de: 'Myke Towers', aviso: 'si', consejo: 'La letra es de adultos de principio a fin. Dile que no y dale otra de baile.' },
  { id: 3258312071, quien: 'La tía Mari Carmen', tema: 'Potra salvaje', de: 'Isabel Aaiún', aviso: 'no', consejo: 'La cantan la abuela y el nieto. De las pocas que juntan a las dos mesas.' },
  { id: 2778160191, quien: 'La hermana mayor', tema: 'Espresso', de: 'Sabrina Carpenter', aviso: 'limpia', consejo: 'Hay dos versiones, y una lleva la letra limpia. Que el DJ traiga esa.' },
  { id: 3165861391, quien: 'Un padre', tema: 'Gasolina', de: 'Daddy Yankee', aviso: 'no', consejo: 'No lleva aviso, pero la letra va con segundas. Los niños no la pillan, los abuelos sí. Tú decides.' },
  { id: 2638201552, quien: 'Dos de sexto', tema: 'Gata Only', de: 'FloyyMenor', aviso: 'si', consejo: 'Se la saben por los bailes del móvil. Que la bailen en instrumental y todos contentos.' },
  { id: 68473089, quien: 'Un niño de siete', tema: 'Waka Waka', de: 'Shakira', aviso: 'no', consejo: 'Tiene baile y lo saben todos. Llena la pista en diez segundos.' },
  { id: 1741494317, quien: 'El del traje de marinero', tema: 'Tití me preguntó', de: 'Bad Bunny', aviso: 'si', consejo: 'Es su día, pero la letra no es para la mesa de los abuelos. Hay otras suyas más suaves.' },
];
const MARCA = { si: 'Lleva aviso de letra explícita', no: 'Sin aviso', limpia: 'Con aviso y con versión limpia' };

/** Los niños piden canciones al DJ de la comunión y tú decides. */
export default function SeLaPonemos({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'se_la_ponemos');
  const [dicho, setDicho] = useState<boolean[]>([]);
  const [viendo, setViendo] = useState(false);
  const i = viendo ? dicho.length - 1 : dicho.length, fin = i >= PIDEN.length;
  const p = PIDEN[Math.min(i, PIDEN.length - 1)];
  const responde = (si: boolean) => { if (si) sonar('/sounds/guias/ninos-vitorean.mp3', { volumen: .8 }); else callar(); setDicho([...dicho, si]); setViendo(true); };
  const conAviso = dicho.filter((si, n) => si && PIDEN[n].aviso === 'si').length, puestas = dicho.filter(Boolean).length;
  return (
    <MarcoPieza zona={zona} color="#075985" foto="djcom-pies" alt="Piernas de cuatro niños bailando descalzos en una fiesta, con globos detrás" pos="50% 70%" titulo="¿Se la ponemos?"
      creditos={<>El aviso es el de {enlace('https://www.deezer.com/', 'Deezer')}, mirado canción por canción el 1 de enero de 2027. Vítores de {enlace('https://freesound.org/people/ElevatorFan2020/sounds/852097/', 'ElevatorFan2020')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/legs-of-children-dancing-at-a-birthday-party-6343171/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Eres quien manda en la música. Vienen a pedirte ocho canciones.</p>
      {fin ? (
        <div className="mt-5 p-5" style={{ background: '#fff', color: '#161412' }} aria-live="polite">
          <p className="text-3xl font-black">Has puesto {puestas} de {PIDEN.length}</p>
          <p className="text-lg leading-snug font-bold mt-2">{conAviso === 0 ? 'Ninguna con aviso. Te ha salido una lista que puede sonar con los abuelos delante.' : `${conAviso} ${conAviso === 1 ? 'llevaba' : 'llevaban'} aviso de letra explícita. Alguna mesa se ha mirado.`}</p>
          <p className="text-lg leading-snug mt-2">En una comunión de verdad esto lo decide el DJ en tres segundos. Dile antes dónde está tu límite.</p>
          <button type="button" onClick={() => { callar(); setDicho([]); setViendo(false); }} className="flex items-center gap-2 mt-4 px-5 py-3 text-lg font-black" style={{ background: '#FFD84D' }}><RotateCcw aria-hidden /> Otra vez</button>
        </div>
      ) : (
        <>
          <div className="mt-5 p-5 min-h-[9.5rem]" style={{ background: '#fff', color: '#161412' }}>
            <p className="text-base font-bold" style={{ color: '#075985' }}>{p.quien} · {i + 1} de {PIDEN.length}</p>
            <p className="text-3xl sm:text-4xl font-black leading-tight mt-1">{p.tema}</p>
            <p className="text-lg">{p.de}</p>
            {viendo && <p className="inline-block mt-2 px-2 py-0.5 text-sm font-black" style={{ background: p.aviso === 'si' ? '#B91C1C' : p.aviso === 'limpia' ? '#92400E' : '#166534', color: '#fff' }}>{MARCA[p.aviso]}</p>}
          </div>
          <div aria-live="polite" className="min-h-[6.5rem] mt-4">
            <p className="text-lg sm:text-xl leading-snug font-bold">{viendo ? p.consejo : 'Están esperando. Y detrás viene otro.'}</p>
          </div>
          {viendo
            ? <button type="button" onClick={() => setViendo(false)} className="self-start px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{dicho.length === PIDEN.length ? 'Cómo ha quedado' : 'El siguiente'}</button>
            : <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => responde(true)} className="flex items-center justify-center gap-2 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><ThumbsUp aria-hidden /> Sí</button>
              <button type="button" onClick={() => responde(false)} className="flex items-center justify-center gap-2 py-4 text-xl font-black" style={{ border: '2px solid #fff' }}><ThumbsDown aria-hidden /> No</button>
            </div>}
        </>
      )}
    </MarcoPieza>
  );
}
